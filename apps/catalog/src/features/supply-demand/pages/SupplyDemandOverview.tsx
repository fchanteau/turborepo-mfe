import {
  Button,
  cn,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  DataTable,
  FilterMenu,
} from "@repo/ui";
import type { DataTableCellContext, DataTableColumnDef, FilterSection, FilterValue } from "@repo/ui";
import { CopyIcon, ListIcon, NetworkIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { containerTypeGroups, containerTypes, getSupplyDemandRows, locations, valueKey, weeks } from "../data.ts";
import type { ContainerType, SupplyDemandRow } from "../data.ts";

const MAX_SIZE_TYPES = 4;

const filterSections: FilterSection[] = [
  {
    id: "sizeType",
    label: "Size/type group",
    required: true,
    maxSelected: MAX_SIZE_TYPES,
    maxSelectedMessage: `You cannot select more than ${MAX_SIZE_TYPES} sizetypes. Unselect some sizetypes to select other ones.`,
    categories: Object.entries(containerTypeGroups).map(([id, group]) => ({
      id,
      label: group.label,
      options: group.types.map((type) => ({ value: type, label: type })),
    })),
  },
  {
    id: "location",
    label: "Location",
    required: true,
    categories: [
      {
        id: "shanghai-area",
        label: "CNSHA_AREA",
        options: locations.map(({ code, city }) => ({ value: code, label: code, description: city })),
      },
    ],
  },
];

const defaultFilters: FilterValue = {
  sizeType: ["20ST", "40ST"],
  location: locations.map(({ code }) => code),
};

const sameSelection = (a: string[] = [], b: string[] = []) =>
  a.length === b.length && a.every((value) => b.includes(value));

const unitsFormatter = new Intl.NumberFormat("fr-FR");
const weekFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
  timeZone: "UTC",
});

const isBold = (row: SupplyDemandRow) => row.kind === "total" || row.kind === "location";

function RowLabel({ row }: { row: SupplyDemandRow }) {
  const Icon = row.kind === "flow" ? ListIcon : NetworkIcon;
  return (
    <div className="flex items-center gap-2">
      {row.kind !== "location" && <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
      <span className={cn(isBold(row) && "font-semibold")}>{row.label}</span>
      {row.description && <span className="text-xs uppercase text-muted-foreground">{row.description}</span>}
    </div>
  );
}

// One column group per container type, with one column per week. The first week is the current one.
const weekGroup = (containerType: ContainerType): DataTableColumnDef<SupplyDemandRow> => ({
  id: containerType,
  header: () => <div className="text-center font-semibold">{containerType}</div>,
  meta: { headerClassName: "border-l bg-primary text-primary-foreground" },
  columns: weeks.map<DataTableColumnDef<SupplyDemandRow>>((week, index) => ({
    id: valueKey(containerType, week),
    accessorFn: (row) => row.values[valueKey(containerType, week)],
    header: weekFormatter.format(new Date(week)),
    enableColumnFilter: false,
    enableGlobalFilter: false,
    meta: {
      headerClassName: cn("font-semibold", index === 0 && "border-l bg-primary/10"),
      cellClassName: cn("tabular-nums", index === 0 && "border-l bg-primary/5"),
    },
    cell: ({ row, getValue }) => {
      const units = getValue() as number;
      return (
        <span className={cn(isBold(row.original) && "font-semibold", units < 0 && "text-destructive")}>
          {unitsFormatter.format(units)}
        </span>
      );
    },
  })),
});

const labelColumn: DataTableColumnDef<SupplyDemandRow> = {
  id: "units",
  header: "Units",
  columns: [
    {
      id: "label",
      accessorFn: (row) => [row.label, row.description].filter(Boolean).join(" "),
      header: "Weeks",
      enableColumnFilter: false,
      meta: { headerClassName: "font-semibold" },
      cell: ({ row }) => <RowLabel row={row.original} />,
    },
  ],
};

const copyToClipboard = (text: string) => void navigator.clipboard.writeText(text);

function renderCellContextMenu({ row, columnId, value }: DataTableCellContext<SupplyDemandRow>) {
  if (columnId === "label") {
    return (
      <ContextMenuGroup>
        <ContextMenuLabel>{row.label}</ContextMenuLabel>
        <ContextMenuItem onClick={() => copyToClipboard(row.label)}>
          <CopyIcon />
          Copy label
        </ContextMenuItem>
      </ContextMenuGroup>
    );
  }

  // Value columns are keyed by `valueKey(containerType, week)`.
  const [containerType, week] = columnId.split("|");
  const units = unitsFormatter.format(value as number);
  return (
    <>
      <ContextMenuGroup>
        <ContextMenuLabel>
          {row.label} · {containerType} · {weekFormatter.format(new Date(week))}
        </ContextMenuLabel>
        <ContextMenuItem onClick={() => copyToClipboard(String(value))}>
          <CopyIcon />
          Copy value ({units})
        </ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuItem onClick={() => copyToClipboard(row.label)}>
        <CopyIcon />
        Copy label
      </ContextMenuItem>
    </>
  );
}

export function SupplyDemandOverview() {
  const navigate = useNavigate();
  const [draftFilters, setDraftFilters] = useState<FilterValue>(defaultFilters);
  const [filters, setFilters] = useState<FilterValue>(defaultFilters);

  const isDirty = filterSections.some((section) => !sameSelection(draftFilters[section.id], filters[section.id]));
  const isValid = filterSections.every((section) => !section.required || (draftFilters[section.id]?.length ?? 0) > 0);

  const columns = useMemo(
    () => [
      labelColumn,
      ...containerTypes.filter((type) => filters.sizeType?.includes(type)).map(weekGroup),
    ],
    [filters.sizeType],
  );
  const rows = useMemo(() => getSupplyDemandRows(filters.location ?? []), [filters.location]);

  return (
    <section>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Global overview</h1>
          <p className="text-sm text-muted-foreground">
            Empty container balance per location and flow, by container type and week.
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate("..", { relative: "path" })}>
          ← Back
        </Button>
      </div>
      <div className="mb-4 flex items-center gap-2">
        <FilterMenu
          label="Supply and demand filters"
          sections={filterSections}
          value={draftFilters}
          onValueChange={setDraftFilters}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!isDirty || !isValid}
          onClick={() => setFilters(draftFilters)}
          className="border-dashed"
        >
          Apply changes
        </Button>
        {isDirty && (
          <Button type="button" size="sm" variant="ghost" onClick={() => setDraftFilters(filters)}>
            Discard
          </Button>
        )}
        {!isValid && <p className="text-sm text-destructive">Select at least one sizetype and one location.</p>}
      </div>
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(row) => row.id}
        getSubRows={(row) => row.children}
        filterPlaceholder="Search locations or flows..."
        pageSize={100}
        stickyFirstColumn
        enablePagination={false}
        renderCellContextMenu={renderCellContextMenu}
      />
    </section>
  );
}
