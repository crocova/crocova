"use client"

import type { TeamWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { PlusIcon, TeamsIcon, TrashIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface TeamsTemplateProps {
  // Data
  readonly teams: TeamWithDetailsDto[]

  // State
  readonly isLoading: boolean
  readonly canManageTeams: boolean

  // Create modal state
  readonly showCreateModal: boolean
  readonly newTeamName: string
  readonly newTeamDescription: string
  readonly isCreating: boolean
  readonly error: string | null

  // Handlers
  readonly onOpenCreateModal: () => void
  readonly onCloseCreateModal: () => void
  readonly onTeamNameChange: (value: string) => void
  readonly onTeamDescriptionChange: (value: string) => void
  readonly onCreateTeam: (e: React.FormEvent) => void
  readonly onDeleteTeam: (teamId: string) => void
}

export function TeamsTemplate({
  teams,
  isLoading,
  canManageTeams,
  showCreateModal,
  newTeamName,
  newTeamDescription,
  isCreating,
  error,
  onOpenCreateModal,
  onCloseCreateModal,
  onTeamNameChange,
  onTeamDescriptionChange,
  onCreateTeam,
  onDeleteTeam,
}: TeamsTemplateProps) {
  const t = useTranslations()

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
        <LoadingSkeleton variant="card" count={3} />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("teams.title")}
        subtitle={t("teams.subtitle")}
        actions={
          canManageTeams && (
            <Button onClick={onOpenCreateModal}>
              <PlusIcon size="sm" className="mr-2" />
              {t("teams.create")}
            </Button>
          )
        }
      />

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <EmptyState
          icon={<TeamsIcon size="lg" />}
          title={t("teams.noTeams")}
          description={t("teams.noTeamsDescription")}
          action={
            canManageTeams ? { label: t("teams.create"), onClick: onOpenCreateModal } : undefined
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageTeams && (
            <Button
              variant="ghost"
              onClick={onOpenCreateModal}
              className="flex h-auto min-h-[200px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
            >
              <PlusIcon size="lg" className="mb-2" />
              <span className="text-sm font-medium">{t("teams.createNew")}</span>
            </Button>
          )}

          {/* Team Cards */}
          {teams.map((team) => (
            <CardContainer
              key={team.id}
              padding="md"
              shadow="sm"
              className="transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-lg font-bold text-[#a800b7]">
                  {team.name.charAt(0)}
                </div>
                {canManageTeams && (
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteTeam(team.id)}
                      className="rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title={t("teams.delete")}
                    >
                      <TrashIcon size="sm" />
                    </Button>
                  </div>
                )}
              </div>

              <Heading level={3} size="md">
                {team.name}
              </Heading>
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {team.description || t("teams.noDescription")}
              </p>

              <div className="mt-4 flex items-center justify-between">
                {team.creator && (
                  <div className="flex items-center gap-2">
                    <Avatar
                      src={team.creator.image}
                      fallback={team.creator.name?.[0] || team.creator.email[0]}
                      size="sm"
                    />
                    <div>
                      <p className="text-xs text-gray-500">{t("teams.createdBy")}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {team.creator.name || team.creator.email}
                      </p>
                    </div>
                  </div>
                )}
                <div className="text-right">
                  <p className="text-xs text-gray-500">{t("teams.members")}</p>
                  <p className="text-sm font-semibold text-gray-900">{team.memberCount || 0}</p>
                </div>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">
                  {t("teams.created")} {formatDate(team.createdAt)}
                </p>
              </div>
            </CardContainer>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={onCloseCreateModal}
        title={t("teams.create")}
        size="md"
      >
        <Form onSubmit={onCreateTeam} spacing="md">
          <FormField label={t("teams.name")} required>
            <Input
              type="text"
              value={newTeamName}
              onChange={(e) => onTeamNameChange(e.target.value)}
              placeholder={t("teams.namePlaceholder")}
              required
            />
          </FormField>
          <FormField label={t("teams.description")}>
            <Textarea
              value={newTeamDescription}
              onChange={(e) => onTeamDescriptionChange(e.target.value)}
              placeholder={t("teams.descriptionPlaceholder")}
              className="min-h-[80px]"
            />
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
            <Button type="submit" disabled={isCreating || !newTeamName.trim()}>
              {isCreating ? t("teams.creating") : t("teams.create")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}
