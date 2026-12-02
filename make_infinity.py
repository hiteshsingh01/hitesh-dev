#!/usr/bin/env python3
"""Generate the DevOps infinity logo as a GLB.

Usage:
    blender --background --python make_infinity.py
    OUT=/some/path.glb blender --background --python make_infinity.py

The loop is a lemniscate in Blender's XZ plane (vertical), with a sine wave in
Y so the two crossing strands pass in front of and behind each other instead of
touching. Eight evenly spaced spheres are named node_0 .. node_7.
"""

from __future__ import annotations

import math
import os
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

HEX_COLOR = "#33C482"
TUBE_RADIUS = 0.045
NODE_RADIUS = 0.10
DEPTH = 0.35
WIDTH = 4.0
HEIGHT_SCALE = 1.4
TUBE_SIDES = 12
TUBE_SAMPLES = 512
SPHERE_SEGMENTS = 16
SPHERE_RINGS = 8
TRIANGLE_LIMIT = 20_000

STAGES = (
    "plan",
    "code",
    "build",
    "test",
    "release",
    "deploy",
    "operate",
    "monitor",
)

SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_OUT = SCRIPT_DIR / "public" / "models" / "devops-infinity.glb"


# ---------------------------------------------------------------------------
# Maths
# ---------------------------------------------------------------------------


def srgb_channel_to_linear(value: float) -> float:
    if value <= 0.04045:
        return value / 12.92
    return ((value + 0.055) / 1.055) ** 2.4


def hex_to_linear(hex_value: str) -> tuple[float, float, float, float]:
    value = hex_value.lstrip("#")
    if len(value) != 6:
        raise ValueError(f"Expected a 6-digit hex colour, got {hex_value!r}")
    rgb = [int(value[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    linear = [srgb_channel_to_linear(channel) for channel in rgb]
    return (linear[0], linear[1], linear[2], 1.0)


def lemniscate_point(angle: float) -> Vector:
    """A 3D lemniscate in XZ with a front/back wave in Y."""
    sin_a = math.sin(angle)
    cos_a = math.cos(angle)
    denominator = 1.0 + sin_a * sin_a
    radius = WIDTH * 0.5

    x = radius * cos_a / denominator
    z = HEIGHT_SCALE * radius * sin_a * cos_a / denominator
    y = DEPTH * sin_a
    return Vector((x, y, z))


def sample_loop(count: int) -> list[Vector]:
    return [lemniscate_point(2.0 * math.pi * i / count) for i in range(count)]


def arc_lengths(points: list[Vector]) -> tuple[list[float], float]:
    lengths = [0.0]
    for index in range(1, len(points)):
        lengths.append(lengths[-1] + (points[index] - points[index - 1]).length)
    total = lengths[-1] + (points[0] - points[-1]).length
    return lengths, total


def point_at_distance(
    points: list[Vector], lengths: list[float], total: float, distance: float
) -> Vector:
    distance %= total
    low, high = 0, len(points) - 1
    while low < high:
        middle = (low + high + 1) // 2
        if lengths[middle] <= distance:
            low = middle
        else:
            high = middle - 1

    start_index = low
    if start_index == len(points) - 1:
        start = points[-1]
        end = points[0]
        segment_length = (end - start).length
        local_distance = distance - lengths[-1]
    else:
        start = points[start_index]
        end = points[start_index + 1]
        segment_length = lengths[start_index + 1] - lengths[start_index]
        local_distance = distance - lengths[start_index]

    if segment_length <= 1e-12:
        return start.copy()
    return start.lerp(end, local_distance / segment_length)


# ---------------------------------------------------------------------------
# Scene helpers
# ---------------------------------------------------------------------------


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for datablocks in (
        bpy.data.meshes,
        bpy.data.curves,
        bpy.data.materials,
        bpy.data.objects,
    ):
        for datablock in list(datablocks):
            datablocks.remove(datablock)


def make_material() -> bpy.types.Material:
    color = hex_to_linear(HEX_COLOR)
    material = bpy.data.materials.new("DevOps_Green")
    material.use_nodes = True
    material.diffuse_color = color

    nodes = material.node_tree.nodes
    principled = nodes.get("Principled BSDF")
    if principled is None:
        principled = nodes.new("ShaderNodeBsdfPrincipled")
        output = nodes.get("Material Output")
        if output is None:
            output = nodes.new("ShaderNodeOutputMaterial")
        material.node_tree.links.new(principled.outputs["BSDF"], output.inputs["Surface"])

    principled.inputs["Base Color"].default_value = color
    principled.inputs["Metallic"].default_value = 0.0
    principled.inputs["Roughness"].default_value = 0.35

    emission_input = principled.inputs.get("Emission Color")
    if emission_input is None:
        emission_input = principled.inputs.get("Emission")
    if emission_input is not None:
        emission_input.default_value = color

    emission_strength = principled.inputs.get("Emission Strength")
    if emission_strength is not None:
        emission_strength.default_value = 2.0

    return material


def clean_mesh(mesh: bpy.types.Mesh, distance: float = 1e-5) -> None:
    """Merge duplicate vertices so exported meshes are watertight."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=distance)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def make_tube(points: list[Vector], material: bpy.types.Material) -> bpy.types.Object:
    count = len(points)
    tangents: list[Vector] = []
    for index in range(count):
        previous = points[(index - 1) % count]
        following = points[(index + 1) % count]
        tangents.append((following - previous).normalized())

    # Parallel transport a normal along the loop so the round tube does not
    # flip inside out or twist wildly between segments.
    reference = Vector((0.0, 0.0, 1.0))
    if abs(tangents[0].dot(reference)) > 0.95:
        reference = Vector((1.0, 0.0, 0.0))
    normal = (reference - tangents[0] * reference.dot(tangents[0])).normalized()

    frames: list[tuple[Vector, Vector]] = []
    for index, tangent in enumerate(tangents):
        if index > 0:
            rotation = tangents[index - 1].rotation_difference(tangent)
            normal = rotation @ normal
        normal = (normal - tangent * normal.dot(tangent)).normalized()
        binormal = tangent.cross(normal).normalized()
        frames.append((normal, binormal))

    vertices: list[Vector] = []
    for point, (normal, binormal) in zip(points, frames):
        for side in range(TUBE_SIDES):
            angle = 2.0 * math.pi * side / TUBE_SIDES
            offset = (
                normal * math.cos(angle) * TUBE_RADIUS
                + binormal * math.sin(angle) * TUBE_RADIUS
            )
            vertices.append(point + offset)

    faces: list[tuple[int, int, int, int]] = []
    for ring in range(count):
        next_ring = (ring + 1) % count
        for side in range(TUBE_SIDES):
            next_side = (side + 1) % TUBE_SIDES
            a = ring * TUBE_SIDES + side
            b = ring * TUBE_SIDES + next_side
            c = next_ring * TUBE_SIDES + next_side
            d = next_ring * TUBE_SIDES + side
            faces.append((a, b, c, d))

    mesh = bpy.data.meshes.new("devops_infinity_mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.validate()
    mesh.update()
    clean_mesh(mesh)

    for polygon in mesh.polygons:
        polygon.use_smooth = True

    obj = bpy.data.objects.new("devops_infinity", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def make_node(
    index: int, position: Vector, material: bpy.types.Material
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=SPHERE_SEGMENTS,
        ring_count=SPHERE_RINGS,
        radius=NODE_RADIUS,
        location=position,
    )
    obj = bpy.context.active_object
    obj.name = f"node_{index}"
    obj.data.name = f"node_{index}_mesh"
    obj["stage"] = STAGES[index]
    obj["stage_index"] = index
    clean_mesh(obj.data)
    obj.data.materials.append(material)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def triangle_count(objects: list[bpy.types.Object]) -> int:
    total = 0
    for obj in objects:
        mesh = obj.data
        mesh.calc_loop_triangles()
        total += len(mesh.loop_triangles)
    return total


def resolve_output_path() -> Path:
    raw = os.environ.get("OUT")
    if raw:
        out = Path(raw).expanduser()
        if not out.is_absolute():
            out = Path.cwd() / out
    else:
        out = DEFAULT_OUT
    out = out.resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    return out


# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------


def main() -> None:
    reset_scene()
    material = make_material()

    points = sample_loop(TUBE_SAMPLES)
    loop = make_tube(points, material)

    lengths, total_length = arc_lengths(points)
    nodes: list[bpy.types.Object] = []
    for index, stage in enumerate(STAGES):
        # Offset by half a step so no node sits on the crossing, where two
        # labels would overlap in a front view.
        distance = total_length * (index + 0.5) / len(STAGES)
        position = point_at_distance(points, lengths, total_length, distance)
        node = make_node(index, position, material)
        print(f"[nodes] node_{index}: {stage} at {tuple(round(v, 4) for v in position)}")
        nodes.append(node)

    objects = [loop, *nodes]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = loop
    bpy.context.view_layer.update()

    triangles = triangle_count(objects)
    if triangles >= TRIANGLE_LIMIT:
        raise SystemExit(
            f"Triangle budget exceeded: {triangles:,} >= {TRIANGLE_LIMIT:,}"
        )

    output = resolve_output_path()
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_texcoords=False,
        export_extras=True,
    )

    print(f"[export] {output}")
    print(f"[stats] objects={len(objects)} nodes={len(nodes)} triangles={triangles:,}")


if __name__ == "__main__":
    main()
