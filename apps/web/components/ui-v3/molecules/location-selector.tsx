"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import type { CountryDto, CreateJobPostingLocationDto, JobPostingLocationDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import {
  AsyncSearchableSelect,
  type AsyncSearchableSelectOption,
} from "../atoms/async-searchable-select"
import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { PlusIcon, TrashIcon } from "../atoms/icons"
import { Label } from "../atoms/label"
import { SearchableSelect, type SearchableSelectOption } from "../atoms/searchable-select"

interface LocationSelectorProps {
  /** Current locations (for edit mode) */
  readonly value: JobPostingLocationDto[] | CreateJobPostingLocationDto[]
  /** Callback when locations change */
  readonly onChange: (locations: CreateJobPostingLocationDto[]) => void
  /** Disabled state */
  readonly disabled?: boolean
  /** Error state */
  readonly error?: boolean
  /** Minimum locations required */
  readonly minLocations?: number
  /** Show label */
  readonly showLabel?: boolean
  /** Custom label */
  readonly label?: string
  /** Custom class */
  readonly className?: string
}

export function LocationSelector({
  value,
  onChange,
  disabled = false,
  error = false,
  minLocations = 1,
  showLabel = true,
  label,
  className,
}: LocationSelectorProps) {
  const t = useTranslations()
  const notify = useNotification()
  const [countries, setCountries] = useState<CountryDto[]>([])
  const [isLoadingCountries, setIsLoadingCountries] = useState(true)

  // New location form state
  const [newCountryId, setNewCountryId] = useState<string | null>(null)
  const [newCityId, setNewCityId] = useState<string | null>(null)
  const [newCityName, setNewCityName] = useState<string>("")
  const [newIsRemote, setNewIsRemote] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)

  // Fetch countries on mount
  useEffect(() => {
    async function fetchCountries() {
      try {
        setIsLoadingCountries(true)
        const data = await apiClient.getCountries()
        setCountries(data)
      } catch (err) {
        console.error("Failed to fetch countries:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoadingCountries(false)
      }
    }
    fetchCountries()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [])

  // Reset city when country changes
  useEffect(() => {
    setNewCityId(null)
    setNewCityName("")
  }, [newCountryId])

  // Check if current selection would be a duplicate
  const isCurrentSelectionDuplicate = useMemo(() => {
    if (!newCountryId) return false
    return value.some(
      (loc) => loc.countryId === newCountryId && (loc.cityId ?? null) === (newCityId ?? null)
    )
  }, [newCountryId, newCityId, value])

  const handleAddLocation = useCallback(() => {
    if (!newCountryId) return

    // Check for duplicate location
    if (isCurrentSelectionDuplicate) {
      notify.warning(t("jobPostings.form.duplicateLocationWarning"))
      return
    }

    // Get country name
    const country = countries.find((c) => c.id === newCountryId)
    const countryName = country?.name

    const newLocation = {
      countryId: newCountryId,
      cityId: newCityId ?? undefined,
      isRemote: newIsRemote,
      // Include names for preview display
      countryName,
      cityName: newCityName || undefined,
    }

    // Preserve existing location data including names
    const currentLocations = value.map((loc) => ({
      countryId: loc.countryId,
      cityId: loc.cityId ?? undefined,
      isRemote: loc.isRemote ?? false,
      countryName: "countryName" in loc ? loc.countryName : undefined,
      cityName: "cityName" in loc ? loc.cityName : undefined,
    }))

    onChange([...currentLocations, newLocation])

    // Reset form
    setNewCountryId(null)
    setNewCityId(null)
    setNewCityName("")
    setNewIsRemote(false)
    setShowAddForm(false)
  }, [
    newCountryId,
    newCityId,
    newCityName,
    newIsRemote,
    value,
    onChange,
    countries,
    isCurrentSelectionDuplicate,
    notify,
    t,
  ])

  const handleRemoveLocation = useCallback(
    (index: number) => {
      if (value.length <= minLocations) return
      const newLocations = value
        .filter((_, i) => i !== index)
        .map((loc) => ({
          countryId: loc.countryId,
          cityId: loc.cityId ?? undefined,
          isRemote: loc.isRemote ?? false,
          countryName: "countryName" in loc ? loc.countryName : undefined,
          cityName: "cityName" in loc ? loc.cityName : undefined,
        }))
      onChange(newLocations)
    },
    [value, minLocations, onChange]
  )

  const getLocationLabel = useCallback(
    (loc: JobPostingLocationDto | CreateJobPostingLocationDto) => {
      const parts: string[] = []

      // City name
      if ("cityName" in loc && loc.cityName) {
        parts.push(loc.cityName)
      }

      // Country name
      if ("countryName" in loc && loc.countryName) {
        parts.push(loc.countryName)
      } else {
        const country = countries.find((c) => c.id === loc.countryId)
        if (country) parts.push(country.name)
      }

      // Remote flag
      if (loc.isRemote) {
        parts.push(`(${t("jobPostings.form.remote")})`)
      }

      return parts.join(", ") || t("jobPostings.form.unknownLocation")
    },
    [countries, t]
  )

  const displayLabel = label || t("jobPostings.form.locations")

  const countryOptions: SearchableSelectOption[] = useMemo(
    () => countries.map((c) => ({ value: c.id, label: c.name })),
    [countries]
  )

  const countryPlaceholder = isLoadingCountries
    ? t("common.loading")
    : t("jobPostings.form.selectCountry")

  const selectedCountryName = useMemo(() => {
    if (!newCountryId) return ""
    const country = countries.find((c) => c.id === newCountryId)
    return country?.name || ""
  }, [newCountryId, countries])

  // City search callback - returns options for AsyncSearchableSelect
  const handleCitySearch = useCallback(
    async (query: string): Promise<AsyncSearchableSelectOption[]> => {
      if (!newCountryId) return []
      const cities = await apiClient.searchCities(query, newCountryId)
      return cities.map((c) => ({ value: c.id, label: c.name }))
    },
    [newCountryId]
  )

  // Load initial cities when dropdown opens (top 20 cities from country)
  const loadInitialCities = useCallback(async (): Promise<AsyncSearchableSelectOption[]> => {
    if (!newCountryId) return []
    const cities = await apiClient.getCitiesByCountry(newCountryId)
    return cities.slice(0, 20).map((c) => ({ value: c.id, label: c.name }))
  }, [newCountryId])

  // Handle city selection - capture both ID and name
  const handleCityChange = useCallback((value: string | number | null) => {
    setNewCityId(value as string | null)
    if (value === null) {
      setNewCityName("")
    }
  }, [])

  const handleCitySelect = useCallback((option: AsyncSearchableSelectOption) => {
    setNewCityName(option.label)
  }, [])

  return (
    <div className={cn("space-y-3", className)}>
      {showLabel && (
        <div>
          <Label className="text-sm font-medium text-gray-700">{displayLabel}</Label>
          <p className="mt-0.5 text-xs text-gray-500">
            {t("jobPostings.form.locationsDescription")}
          </p>
        </div>
      )}

      {/* Current locations list */}
      <div className="space-y-2">
        {value.map((loc, index) => (
          <div
            key={`${loc.countryId}-${loc.cityId || "no-city"}-${loc.isRemote}`}
            className={cn(
              "flex items-center justify-between rounded-sm border bg-white px-3 py-2",
              error ? "border-red-300" : "border-gray-200"
            )}
          >
            <span className="text-sm text-gray-700">{getLocationLabel(loc)}</span>
            {value.length > minLocations && !disabled && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveLocation(index)}
                className="h-7 w-7 p-0 text-gray-400 hover:text-red-500"
              >
                <TrashIcon size="sm" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Add location form */}
      {showAddForm ? (
        <div className="space-y-3 rounded-sm border border-gray-200 bg-gray-50 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Country select */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-600">
                {t("jobPostings.form.country")} *
              </Label>
              <SearchableSelect
                value={newCountryId}
                onChange={(val) => setNewCountryId(val as string | null)}
                options={countryOptions}
                placeholder={countryPlaceholder}
                searchPlaceholder={t("common.search")}
                emptyMessage={t("common.noResults")}
                isLoading={isLoadingCountries}
                disabled={isLoadingCountries}
                size="md"
              />
            </div>

            {/* City search */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-600">
                {t("jobPostings.form.city")}
                <span className="ml-1 font-normal text-gray-400">
                  ({t("common.optional") || "optional"})
                </span>
              </Label>
              <AsyncSearchableSelect
                value={newCityId}
                onChange={handleCityChange}
                onSelect={handleCitySelect}
                onSearch={handleCitySearch}
                loadInitialOptions={loadInitialCities}
                disabled={!newCountryId}
                placeholder={
                  !newCountryId
                    ? t("jobPostings.form.selectCountryFirst")
                    : t("jobPostings.form.searchCity") || "Search city..."
                }
                searchPlaceholder={t("common.search")}
                emptyMessage={t("jobPostings.form.noCitiesFound") || "No cities found"}
                minCharsMessage={t("jobPostings.form.typeToSearch") || "Type to search..."}
                minChars={2}
                debounceMs={300}
                size="md"
              />
              {newCountryId && !newCityId && (
                <p className="text-xs text-gray-500">
                  {t("jobPostings.form.entireCountry") ||
                    `Leave empty for entire ${selectedCountryName}`}
                </p>
              )}
            </div>
          </div>

          {/* Remote checkbox */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="new-location-remote"
              checked={newIsRemote}
              onCheckedChange={(checked) => setNewIsRemote(checked === true)}
            />
            <Label htmlFor="new-location-remote" className="text-sm text-gray-700">
              {t("jobPostings.form.remotePosition")}
            </Label>
          </div>

          {/* Duplicate warning */}
          {isCurrentSelectionDuplicate && (
            <p className="text-xs text-amber-600">
              {t("jobPostings.form.duplicateLocationWarning")}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleAddLocation}
              disabled={!newCountryId || isCurrentSelectionDuplicate}
            >
              {t("common.add")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowAddForm(false)
                setNewCountryId(null)
                setNewCityId(null)
                setNewCityName("")
                setNewIsRemote(false)
              }}
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowAddForm(true)}
          disabled={disabled}
          className="text-purple-600 hover:text-purple-700"
        >
          <PlusIcon size="sm" className="mr-1" />
          {t("jobPostings.form.addLocation")}
        </Button>
      )}
    </div>
  )
}
