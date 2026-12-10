import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Eye, MoreHorizontal } from "lucide-react"

import * as api from "@/lib/api"
import { formatAge, formatDateTime } from "@/lib/format"
import { containerImages } from "@/lib/k8s"
import type { K8sObject } from "@/lib/types"
import { K8sObjectDetailsDialog } from "@/components/K8sObjectDetailsDialog"
import {
  EmptyState,
  PageHeader,
  TableSkeleton,
  WarningState,
} from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function ImagesCell({ object }: { object: K8sObject }) {
  const images = containerImages(object)
  if (images.length === 0) {
    return <span className="text-muted-foreground">—</span>
  }
  const shown = images.slice(0, 2)
  return (
    <div
      className="flex max-w-72 flex-wrap items-center gap-1"
      title={images.join("\n")}
    >
      {shown.map((image) => (
        <Badge
          key={image}
          variant="secondary"
          className="max-w-56 truncate font-mono text-xs"
        >
          {image}
        </Badge>
      ))}
      {images.length > 2 && (
        <Badge variant="outline" className="text-xs">
          +{images.length - 2}
        </Badge>
      )}
    </div>
  )
}

export default function TemplatesPage() {
  const [selected, setSelected] = useState<K8sObject | null>(null)

  const templatesQuery = useQuery({
    queryKey: ["actortemplates"],
    queryFn: api.listActorTemplates,
    refetchInterval: 5000,
    retry: false,
  })
  const items = templatesQuery.data?.items
  const templates = items ?? []
  return (
    <>
      <PageHeader title="Templates" description="Actor templates registered with Substrate." />

      {templatesQuery.isLoading ? (
        <TableSkeleton columns={5} />
      ) : templatesQuery.isError ? (
        <WarningState
          title="ActorTemplates unavailable"
          message={`The backend may not have cluster access. ${
            templatesQuery.error instanceof Error
              ? templatesQuery.error.message
              : ""
          }`}
        />
      ) : templates.length === 0 ? (
        <EmptyState
          title="No ActorTemplates found"
          description="Create an ActorTemplate with kubectl ate."
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namespace</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Images</TableHead>
                <TableHead>Age</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((template) => (
                <TableRow key={`${template.namespace}/${template.name}`}>
                  <TableCell className="text-muted-foreground">
                    {template.namespace}
                  </TableCell>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell>
                    <ImagesCell object={template} />
                  </TableCell>
                  <TableCell title={formatDateTime(template.creationTimestamp)}>
                    {formatAge(template.creationTimestamp)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Template actions"
                        >
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setSelected(template)}>
                          <Eye />
                          View details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <K8sObjectDetailsDialog
        object={selected}
        kind="ActorTemplate"
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      />

    </>
  )
}
