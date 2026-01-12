"use client"

import { useMemo } from "react"

import type { AdminOrganizationDto, AdminStatsDto, CountryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { CheckIcon, PlusIcon, UsersIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { SearchableSelect, type SearchableSelectOption } from "../atoms/searchable-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

// Building icon for organizations
function BuildingIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  )
}

interface SuperadminTemplateProps {
  readonly stats: AdminStatsDto | null
  readonly organizations: AdminOrganizationDto[]
  readonly isLoading: boolean
  readonly showCreateModal: boolean
  readonly orgName: string
  readonly ownerEmail: string
  readonly ownerName: string
  readonly countryId: string | null
  readonly defaultLocale: string
  readonly countries: CountryDto[]
  readonly isLoadingCountries: boolean
  readonly isCreating: boolean
  readonly error: string | null
  readonly success: string | null
  readonly onOpenCreateModal: () => void
  readonly onCloseCreateModal: () => void
  readonly onOrgNameChange: (value: string) => void
  readonly onOwnerEmailChange: (value: string) => void
  readonly onOwnerNameChange: (value: string) => void
  readonly onCountryIdChange: (value: string | null) => void
  readonly onDefaultLocaleChange: (value: string) => void
  readonly onCreateOrganization: (e: React.FormEvent) => void
}

export function SuperadminTemplate({
  stats,
  organizations,
  isLoading,
  showCreateModal,
  orgName,
  ownerEmail,
  ownerName,
  countryId,
  defaultLocale,
  countries,
  isLoadingCountries,
  isCreating,
  error,
  success,
  onOpenCreateModal,
  onCloseCreateModal,
  onOrgNameChange,
  onOwnerEmailChange,
  onOwnerNameChange,
  onCountryIdChange,
  onDefaultLocaleChange,
  onCreateOrganization,
}: SuperadminTemplateProps) {
  const t = useTranslations()

  const countryOptions: SearchableSelectOption[] = useMemo(
    () => countries.map((c) => ({ value: c.id, label: c.name })),
    [countries]
  )

  const localeOptions: SearchableSelectOption[] = useMemo(
    () => [
      { value: "en", label: t("organization.languages.en") },
      { value: "es", label: t("organization.languages.es") },
      { value: "pt-BR", label: t("organization.languages.pt-BR") },
    ],
    [t]
  )

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
        <LoadingSkeleton variant="card" count={1} />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("superadmin.title")}
        subtitle={t("superadmin.subtitle")}
        actions={
          <Button onClick={onOpenCreateModal}>
            <PlusIcon size="sm" className="mr-2" />
            {t("superadmin.createOrganization")}
          </Button>
        }
      />

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-600">{success}</div>
      )}
      {error && <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>}

      {/* Stats Cards */}
      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
              <BuildingIcon className="h-6 w-6 text-[#a800b7]" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("superadmin.totalOrganizations")}</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalOrganizations || 0}</p>
            </div>
          </div>
        </CardContainer>

        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <UsersIcon size="md" className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("superadmin.totalUsers")}</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
            </div>
          </div>
        </CardContainer>

        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <CheckIcon size="md" className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("superadmin.activeUsers")}</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalActiveUsers || 0}</p>
            </div>
          </div>
        </CardContainer>
      </div>

      {/* Organizations Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="mb-4 px-4 pt-4">
          <Heading level={2} size="md">
            {t("superadmin.organizations")}
          </Heading>
          <p className="text-sm text-gray-500">{t("superadmin.organizationsSubtitle")}</p>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("superadmin.organization")}</TableHead>
                <TableHead>{t("superadmin.owner")}</TableHead>
                <TableHead>{t("superadmin.membersColumn")}</TableHead>
                <TableHead>{t("superadmin.plan")}</TableHead>
                <TableHead>{t("superadmin.status")}</TableHead>
                <TableHead>{t("superadmin.created")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organizations.map((org) => (
                <TableRow key={org.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-[#a800b7]">
                        {org.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{org.name}</p>
                        <p className="text-xs text-gray-500">{org.slug}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-900">
                      {org.owner?.name || t("superadmin.noName")}
                    </p>
                    <p className="text-xs text-gray-500">{org.owner?.email}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-900">{org.memberCount}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="neutral">{org.plan?.toLowerCase() || "free"}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={org.status === "ACTIVE" ? "ACTIVE" : "neutral"}>
                      {org.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {formatDate(org.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {organizations.length === 0 && (
          <div className="py-12 text-center">
            <BuildingIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-gray-500">{t("superadmin.noOrganizations")}</p>
            <Button className="mt-4" onClick={onOpenCreateModal}>
              {t("superadmin.createFirst")}
            </Button>
          </div>
        )}
      </CardContainer>

      {/* Create Organization Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={onCloseCreateModal}
        title={t("superadmin.createOrganization")}
        size="md"
      >
        <Form onSubmit={onCreateOrganization} spacing="md">
          <FormField label={t("superadmin.organizationName")} required>
            <Input
              type="text"
              value={orgName}
              onChange={(e) => onOrgNameChange(e.target.value)}
              placeholder={t("superadmin.organizationNamePlaceholder")}
              required
            />
          </FormField>
          <FormField label={t("superadmin.ownerEmail")} required>
            <Input
              type="email"
              value={ownerEmail}
              onChange={(e) => onOwnerEmailChange(e.target.value)}
              placeholder={t("superadmin.ownerEmailPlaceholder")}
              required
            />
            <p className="mt-1 text-xs text-gray-500">{t("superadmin.ownerEmailHint")}</p>
          </FormField>
          <FormField label={t("superadmin.ownerNameOptional")}>
            <Input
              type="text"
              value={ownerName}
              onChange={(e) => onOwnerNameChange(e.target.value)}
              placeholder={t("superadmin.ownerNamePlaceholder")}
            />
          </FormField>

          <FormField label={t("organization.country")} required>
            <SearchableSelect
              value={countryId}
              onChange={(val) => onCountryIdChange(val as string | null)}
              options={countryOptions}
              placeholder={
                isLoadingCountries ? t("common.loading") : t("organization.selectCountry")
              }
              searchPlaceholder={t("common.search")}
              emptyMessage={t("common.noResults")}
              isLoading={isLoadingCountries}
              disabled={isLoadingCountries || isCreating}
              size="md"
            />
          </FormField>

          <FormField label={t("organization.language")} required>
            <SearchableSelect
              value={defaultLocale}
              onChange={(val) => onDefaultLocaleChange(val as string)}
              options={localeOptions}
              placeholder={t("organization.selectLanguage")}
              searchPlaceholder={t("common.search")}
              emptyMessage={t("common.noResults")}
              disabled={isCreating}
              size="md"
            />
            <p className="mt-1 text-xs text-gray-500">{t("organization.languageDescription")}</p>
          </FormField>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCloseCreateModal}
              disabled={isCreating}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={
                isCreating || !orgName.trim() || !ownerEmail.trim() || !countryId || !defaultLocale
              }
            >
              {isCreating ? t("superadmin.creating") : t("superadmin.createOrganization")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}
