import {
  Badge,
  Button,
  ContextMenuItem,
  ContextMenuSeparator,
  DataTable,
  DataTableColumnHeader,
} from "@repo/ui";
import type { DataTableCellContext, DataTableColumnDef } from "@repo/ui";
import { CopyIcon, EyeIcon } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../../shared/auth.ts";
import { products } from "../data.ts";
import type { Product } from "../data.ts";

const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const availabilityLabel = (inStock: unknown) => (inStock ? "In stock" : "Out of stock");

const columns: DataTableColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    meta: { filterTitle: "Name" },
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.description}</span>,
  },
  {
    accessorKey: "price",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
    meta: { filterTitle: "Price", filterLabel: (price) => priceFormatter.format(price as number) },
    cell: ({ row }) => priceFormatter.format(row.original.price),
  },
  {
    accessorKey: "inStock",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Availability" />,
    meta: { filterTitle: "Availability", filterLabel: availabilityLabel },
    enableGlobalFilter: false,
    cell: ({ row }) => (
      <Badge variant={row.original.inStock ? "secondary" : "destructive"}>
        {availabilityLabel(row.original.inStock)}
      </Badge>
    ),
  },
];

export function ProductList() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const tableColumns = useMemo<DataTableColumnDef<Product>[]>(
    () => [
      ...columns,
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(row.original.id)}
            aria-label={`View details of ${row.original.name}`}
          >
            Details
          </Button>
        ),
      },
    ],
    [navigate],
  );

  const renderCellContextMenu = ({ row, columnId }: DataTableCellContext<Product>) =>
    columnId === "actions" ? null : (
      <>
        <ContextMenuItem onClick={() => navigate(row.id)}>
          <EyeIcon />
          View details
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => void navigator.clipboard.writeText(row.name)}>
          <CopyIcon />
          Copy name
        </ContextMenuItem>
      </>
    );

  return (
    <section>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Catalog</h1>
          <p className="text-sm text-muted-foreground">Welcome, {user.name}. Pick a product below.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("stock")}>
            Stock overview
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("supply-demand")}>
            Supply and demand
          </Button>
        </div>
      </div>
      <DataTable
        columns={tableColumns}
        data={products}
        getRowId={(product) => product.id}
        filterPlaceholder="Search products..."
        enableColumnFilters
        getSubRows={(product) => product.variants}
        renderCellContextMenu={renderCellContextMenu}
      />
    </section>
  );
}
