import { Button, DataTable, DataTableColumnHeader } from "@repo/ui";
import type { DataTableColumnDef } from "@repo/ui";
import { useNavigate } from "react-router";
import { stockLevels } from "../data.ts";
import type { StockLevel } from "../data.ts";

const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const availableUnits = (stock: StockLevel) => stock.paris + stock.lyon;

const groupHeader = (title: string) => () => <div className="text-center">{title}</div>;

// Group columns have no accessor: they only add a header spanning their sub-columns.
const columns: DataTableColumnDef<StockLevel>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
    meta: { filterTitle: "Product" },
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    id: "warehouses",
    header: groupHeader("Warehouses"),
    columns: [
      {
        accessorKey: "paris",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Paris" />,
        meta: { filterTitle: "Paris" },
        enableGlobalFilter: false,
      },
      {
        accessorKey: "lyon",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Lyon" />,
        meta: { filterTitle: "Lyon" },
        enableGlobalFilter: false,
      },
    ],
  },
  {
    id: "totals",
    header: groupHeader("Totals"),
    columns: [
      {
        id: "available",
        accessorFn: availableUnits,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Available" />,
        meta: { filterTitle: "Available" },
        enableGlobalFilter: false,
        cell: ({ row }) => <span className="font-medium">{availableUnits(row.original)}</span>,
      },
      {
        accessorKey: "incoming",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Incoming" />,
        meta: { filterTitle: "Incoming" },
        enableGlobalFilter: false,
      },
    ],
  },
  {
    id: "valuation",
    header: groupHeader("Valuation"),
    columns: [
      {
        accessorKey: "unitPrice",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Unit price" />,
        meta: { filterTitle: "Unit price", filterLabel: (price) => priceFormatter.format(price as number) },
        enableGlobalFilter: false,
        cell: ({ row }) => priceFormatter.format(row.original.unitPrice),
      },
      {
        id: "stockValue",
        accessorFn: (stock) => availableUnits(stock) * stock.unitPrice,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Stock value" />,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ getValue }) => priceFormatter.format(getValue() as number),
      },
    ],
  },
];

export function StockOverview() {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Stock overview</h1>
          <p className="text-sm text-muted-foreground">Units and value per warehouse, grouped by topic.</p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate("..", { relative: "path" })}>
          ← Back
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={stockLevels}
        getRowId={(stock) => stock.productId}
        filterPlaceholder="Search products..."
        enableColumnFilters
      />
    </section>
  );
}
