"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDownIcon, ChevronRightIcon, FilterIcon, SearchIcon } from "lucide-react"

import { Button } from "#components/button"
import { Checkbox } from "#components/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "#components/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "#components/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/tooltip"

type FilterOption = {
  value: string
  label: string
  /** Secondary text displayed after the label. */
  description?: string
}

type FilterCategory = {
  id: string
  label: string
  options: FilterOption[]
}

type FilterSection = {
  id: string
  label: string
  /** Displays a `*` after the label. Validation is left to the consumer. */
  required?: boolean
  /** Maximum number of selected options across all categories of the section. */
  maxSelected?: number
  /** Tooltip shown on options disabled because `maxSelected` is reached. */
  maxSelectedMessage?: string
  categories: FilterCategory[]
}

/** Selected option values, keyed by section id. */
type FilterValue = Record<string, string[]>

type FilterMenuProps = {
  sections: FilterSection[]
  value: FilterValue
  onValueChange: (value: FilterValue) => void
  /** Accessible label of the trigger button. */
  label?: string
  searchPlaceholder?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

function FilterMenu({
  sections,
  value,
  onValueChange,
  label = "Filters",
  searchPlaceholder = "Search...",
  open: openProp,
  onOpenChange,
  className,
}: FilterMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const open = openProp ?? uncontrolledOpen
  const [activeCategoryId, setActiveCategoryId] = React.useState<string>()
  const panelId = React.useId()

  const setOpen = (next: boolean) => {
    setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  const activeSection = sections.find((section) =>
    section.categories.some((category) => category.id === activeCategoryId)
  )
  const activeCategory = activeSection?.categories.find(
    (category) => category.id === activeCategoryId
  )
  const selectedCount = sections.reduce(
    (count, section) => count + (value[section.id]?.length ?? 0),
    0
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            size="sm"
            aria-label={`${label} (${selectedCount} selected)`}
            className={cn("gap-1 px-2", className)}
          />
        }
      >
        <FilterIcon aria-hidden="true" />
        <span className="h-4 w-px bg-primary-foreground/30" aria-hidden="true" />
        <ChevronDownIcon
          aria-hidden="true"
          className={cn("transition-transform", open && "rotate-180")}
        />
      </PopoverTrigger>
      <PopoverContent
        data-slot="filter-menu-content"
        align="start"
        className="w-auto flex-row items-start gap-0 p-0"
      >
        <div
          data-slot="filter-menu-categories"
          className="max-h-96 w-64 overflow-y-auto py-1"
        >
          {sections.map((section) => (
            <div key={section.id} role="group" aria-labelledby={`${panelId}-${section.id}`}>
              <div
                id={`${panelId}-${section.id}`}
                className="flex items-center justify-between border-b px-3 pt-3 pb-1.5 text-sm font-semibold"
              >
                <span>
                  {section.label}
                  {section.required && <span aria-hidden="true">*</span>}
                </span>
                {section.maxSelected !== undefined && (
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">
                    {value[section.id]?.length ?? 0}/{section.maxSelected}
                  </span>
                )}
              </div>
              {section.categories.map((category) => {
                const isActive = category.id === activeCategoryId
                const selected = value[section.id] ?? []
                const count = category.options.filter((option) =>
                  selected.includes(option.value)
                ).length
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={isActive ? panelId : undefined}
                    onClick={() => setActiveCategoryId(isActive ? undefined : category.id)}
                    className={cn(
                      "flex w-full items-center gap-2 border-b px-3 py-2 text-left text-sm outline-none last:border-b-0 hover:bg-muted focus-visible:bg-muted",
                      isActive &&
                        "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:bg-primary/90"
                    )}
                  >
                    <span className="flex-1 truncate">{category.label}</span>
                    {count > 0 && (
                      <span
                        className={cn(
                          "text-xs tabular-nums",
                          isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                        )}
                      >
                        {count}
                      </span>
                    )}
                    <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0" />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        {activeSection && activeCategory && (
          <FilterMenuOptions
            // Resets the search when switching category.
            key={activeCategory.id}
            id={panelId}
            section={activeSection}
            category={activeCategory}
            selected={value[activeSection.id] ?? []}
            searchPlaceholder={searchPlaceholder}
            onSelectedChange={(selected) =>
              onValueChange({ ...value, [activeSection.id]: selected })
            }
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

function FilterMenuOptions({
  id,
  section,
  category,
  selected,
  searchPlaceholder,
  onSelectedChange,
}: {
  id: string
  section: FilterSection
  category: FilterCategory
  selected: string[]
  searchPlaceholder: string
  onSelectedChange: (selected: string[]) => void
}) {
  const [search, setSearch] = React.useState("")
  const query = search.trim().toLowerCase()
  const options = category.options.filter((option) =>
    [option.label, option.description]
      .filter(Boolean)
      .some((text) => text!.toLowerCase().includes(query))
  )

  const remaining = (section.maxSelected ?? Infinity) - selected.length
  const unselected = options.filter((option) => !selected.includes(option.value))
  const allSelected = options.length > 0 && unselected.length === 0
  const someSelected = unselected.length < options.length
  const maxMessage =
    section.maxSelectedMessage ??
    `You cannot select more than ${section.maxSelected} options. Unselect some options to select other ones.`

  const toggle = (optionValue: string, checked: boolean) =>
    onSelectedChange(
      checked
        ? [...selected, optionValue]
        : selected.filter((value) => value !== optionValue)
    )

  const toggleAll = (checked: boolean) => {
    const values = new Set(options.map((option) => option.value))
    onSelectedChange(
      checked
        ? [...selected, ...unselected.map((option) => option.value)]
        : selected.filter((value) => !values.has(value))
    )
  }

  return (
    <div
      id={id}
      data-slot="filter-menu-options"
      role="group"
      aria-label={category.label}
      className="flex max-h-96 w-60 flex-col self-stretch border-l"
    >
      <div className="border-b p-2">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={`Search ${category.label}`}
            className="placeholder:italic"
          />
        </InputGroup>
      </div>
      <div className="flex-1 overflow-y-auto">
        {options.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results.</p>
        ) : (
          <>
            <FilterMenuOption
              label="Select all"
              checked={allSelected}
              indeterminate={someSelected && !allSelected}
              disabled={!allSelected && unselected.length > remaining}
              disabledMessage={maxMessage}
              onCheckedChange={toggleAll}
            />
            {options.map((option) => {
              const checked = selected.includes(option.value)
              return (
                <FilterMenuOption
                  key={option.value}
                  label={option.label}
                  description={option.description}
                  checked={checked}
                  disabled={!checked && remaining <= 0}
                  disabledMessage={maxMessage}
                  onCheckedChange={(next) => toggle(option.value, next)}
                />
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}

function FilterMenuOption({
  label,
  description,
  checked,
  indeterminate,
  disabled,
  disabledMessage,
  onCheckedChange,
}: {
  label: string
  description?: string
  checked: boolean
  indeterminate?: boolean
  disabled: boolean
  disabledMessage: string
  onCheckedChange: (checked: boolean) => void
}) {
  const row = (
    <label
      data-slot="filter-menu-option"
      data-disabled={disabled || undefined}
      className="flex cursor-pointer items-center gap-2.5 border-b px-3 py-2 text-sm last:border-b-0 hover:bg-muted data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-disabled:hover:bg-transparent"
    >
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next)}
        className="data-disabled:border-dashed"
      />
      <span className="truncate">{label}</span>
      {description && (
        <span className="truncate text-xs text-muted-foreground">{description}</span>
      )}
    </label>
  )

  if (!disabled) return row

  // The tooltip is attached to the row, as disabled checkboxes do not receive pointer events.
  return (
    <Tooltip>
      <TooltipTrigger render={row} />
      <TooltipContent side="bottom">{disabledMessage}</TooltipContent>
    </Tooltip>
  )
}

export { FilterMenu }
export type { FilterCategory, FilterMenuProps, FilterOption, FilterSection, FilterValue }
