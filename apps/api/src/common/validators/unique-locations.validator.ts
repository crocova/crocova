import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from "class-validator"

interface LocationLike {
  countryId: number
  cityId?: number | null
}

@ValidatorConstraint({ async: false })
export class UniqueLocationsConstraint implements ValidatorConstraintInterface {
  validate(locations: LocationLike[] | undefined, _args: ValidationArguments): boolean {
    if (!locations || !Array.isArray(locations)) {
      return true // Let other validators handle required/array validation
    }

    const seen = new Set<string>()
    for (const loc of locations) {
      const key = `${loc.countryId}:${loc.cityId ?? "null"}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
    }
    return true
  }

  defaultMessage(_args: ValidationArguments): string {
    return "Duplicate locations are not allowed. Each location must have a unique country and city combination."
  }
}

export function UniqueLocations(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: UniqueLocationsConstraint,
    })
  }
}
