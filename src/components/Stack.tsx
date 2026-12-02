import { useState } from 'react'
import { stack, stackFilters } from '../data/content'

type StackFilter = (typeof stackFilters)[number]

export function Stack() {
  const [active, setActive] = useState<StackFilter>('all')
  const visible =
    active === 'all' ? stack : stack.filter((group) => group.label === active)

  return (
    <>
      <div
        className="stack-filters"
        role="group"
        aria-label="Filter stack by category"
      >
        {stackFilters.map((filter) => (
          <button
            className="pill glass"
            type="button"
            key={filter}
            aria-pressed={active === filter}
            onClick={() => setActive(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div
        className={`stack-groups${active === 'all' ? '' : ' is-single'}`}
      >
        {visible.map((group, index) => {
          const headingId = `stack-group-${index}`

          return (
            <section
              className="stack-group"
              key={group.label}
              aria-labelledby={headingId}
            >
              <h3 className="stack-group-label" id={headingId}>
                {group.label}
              </h3>
              <ul className="stack-chips">
                {group.value.split(',').map((technology) => (
                  <li className="stack-chip glass" key={technology.trim()}>
                    {technology.trim()}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}
