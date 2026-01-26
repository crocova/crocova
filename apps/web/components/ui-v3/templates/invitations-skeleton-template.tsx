"use client"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { PlusIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "../molecules/card-container"
import { SkeletonBox } from "../molecules/loading-skeleton"

interface InvitationsSkeletonTemplateProps {
  readonly canManageMembers: boolean
}

export function InvitationsSkeletonTemplate({
  canManageMembers,
}: InvitationsSkeletonTemplateProps) {
  const t = useTranslations()

  const statusTabs = [
    { value: "all", label: t("common.all"), selected: true },
    { value: "PENDING", label: t("status.pending"), selected: false },
    { value: "ACCEPTED", label: t("status.accepted"), selected: false },
    { value: "EXPIRED", label: t("status.expired"), selected: false },
  ]

  return (
    <div className="p-8">
      {/* Header - replicates PageHeader DOM with skeleton subtitle */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Heading level={1} size="xl">
            {t("invitations.title")}
          </Heading>
          <SkeletonBox className="mt-1 h-4 w-48" />
        </div>
        {canManageMembers && (
          <div className="flex items-center gap-2">
            <Button disabled>
              <PlusIcon size="sm" className="mr-2" />
              {t("invitations.send")}
            </Button>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2">
        {statusTabs.map((tab) => (
          <Button
            key={tab.value}
            variant={tab.selected ? "default" : "outline"}
            size="sm"
            disabled
            className={tab.selected ? "" : "bg-white text-gray-600"}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead>{t("invitations.email")}</TableHead>
                <TableHead>{t("members.role")}</TableHead>
                <TableHead>{t("members.status")}</TableHead>
                <TableHead>{t("invitations.expires")}</TableHead>
                <TableHead>{t("invitations.sentBy")}</TableHead>
                {canManageMembers && <TableHead align="right">{t("members.actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i} hoverable={false}>
                  <TableCell>
                    <SkeletonBox className="h-4 w-40" />
                    <SkeletonBox className="mt-1.5 h-3 w-24" />
                  </TableCell>
                  <TableCell>
                    <SkeletonBox className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <SkeletonBox className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <SkeletonBox className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <SkeletonBox className="h-4 w-28" />
                  </TableCell>
                  {canManageMembers && (
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-2">
                        <SkeletonBox className="h-7 w-14 rounded-sm" />
                        <SkeletonBox className="h-7 w-14 rounded-sm" />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContainer>
    </div>
  )
}
