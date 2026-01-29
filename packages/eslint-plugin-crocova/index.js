"use strict"

// Existing rules
const noPrismaInServices = require("./rules/no-prisma-in-services")
const noPrismaInControllers = require("./rules/no-prisma-in-controllers")
const noPrismaInListeners = require("./rules/no-prisma-in-listeners")
const noPrismaInExecutors = require("./rules/no-prisma-in-executors")
const noRepositoriesInControllers = require("./rules/no-repositories-in-controllers")
const noHardDeletes = require("./rules/no-hard-deletes")
const requireDtoInApiClient = require("./rules/require-dto-in-api-client")
const noHtmlInCompositions = require("./rules/no-html-in-compositions")
const noHardcodedText = require("./rules/no-hardcoded-text")
const noDirectCompositionImports = require("./rules/no-direct-composition-imports")
const requireTranslationKeysExist = require("./rules/require-translation-keys-exist")
const requireApiErrorNotification = require("./rules/require-api-error-notification")
const noInvalidIdGeneration = require("./rules/no-invalid-id-generation")
const preferReadonlyConstructorParams = require("./rules/prefer-readonly-constructor-params")
const noRoleButtonOnNonButtons = require("./rules/no-role-button-on-non-buttons")
const requireReadonlyProps = require("./rules/require-readonly-props")
const noUnusedEndpoints = require("./rules/no-unused-endpoints")
const noUnusedApiClientMethods = require("./rules/no-unused-api-client-methods")
const noUnusedServiceMethods = require("./rules/no-unused-service-methods")
const noUnusedRepositoryMethods = require("./rules/no-unused-repository-methods")
const noUnusedUIComponents = require("./rules/no-unused-ui-components")
const noConsoleOrNestjsLogger = require("./rules/no-console-or-nestjs-logger")
const requireLocaleCompareInSort = require("./rules/require-locale-compare-in-sort")
const noNestedTernaryInJsx = require("./rules/no-nested-ternary-in-jsx")
const noNestedTernary = require("./rules/no-nested-ternary")
const noMisleadingArrayMutation = require("./rules/no-misleading-array-mutation")
const requireFormValidationConsistency = require("./rules/require-form-validation-consistency")
const requireCalloutTitleTranslation = require("./rules/require-callout-title-translation")

// Prisma rules
const prismaModelPascalCaseWithMap = require("./rules/prisma/model-pascal-case-with-map")
const prismaFieldCamelCaseWithMap = require("./rules/prisma/field-camel-case-with-map")
const prismaConsistentTimestamps = require("./rules/prisma/consistent-timestamps")
const prismaRequireTimestampFields = require("./rules/prisma/require-timestamp-fields")
const prismaRequireUuidV7Ids = require("./rules/prisma/require-uuid-v7-ids")
const prismaNoUnusedModels = require("./rules/prisma/no-unused-models")

// Prisma parser
const prismaParser = require("./parsers/prisma-parser")

module.exports = {
  meta: {
    name: "eslint-plugin-crocova",
    version: "1.10.0",
  },
  parsers: {
    prisma: prismaParser,
  },
  rules: {
    // Existing rules
    "no-prisma-in-services": noPrismaInServices,
    "no-prisma-in-controllers": noPrismaInControllers,
    "no-prisma-in-listeners": noPrismaInListeners,
    "no-prisma-in-executors": noPrismaInExecutors,
    "no-repositories-in-controllers": noRepositoriesInControllers,
    "no-hard-deletes": noHardDeletes,
    "require-dto-in-api-client": requireDtoInApiClient,
    "no-html-in-compositions": noHtmlInCompositions,
    "no-hardcoded-text": noHardcodedText,
    "no-direct-composition-imports": noDirectCompositionImports,
    "require-translation-keys-exist": requireTranslationKeysExist,
    "require-api-error-notification": requireApiErrorNotification,
    "no-invalid-id-generation": noInvalidIdGeneration,
    "prefer-readonly-constructor-params": preferReadonlyConstructorParams,
    "no-role-button-on-non-buttons": noRoleButtonOnNonButtons,
    "require-readonly-props": requireReadonlyProps,
    "no-unused-endpoints": noUnusedEndpoints,
    "no-unused-api-client-methods": noUnusedApiClientMethods,
    "no-unused-service-methods": noUnusedServiceMethods,
    "no-unused-repository-methods": noUnusedRepositoryMethods,
    "no-unused-ui-components": noUnusedUIComponents,
    "no-console-or-nestjs-logger": noConsoleOrNestjsLogger,
    "require-locale-compare-in-sort": requireLocaleCompareInSort,
    "no-nested-ternary-in-jsx": noNestedTernaryInJsx,
    "no-nested-ternary": noNestedTernary,
    "no-misleading-array-mutation": noMisleadingArrayMutation,
    "require-form-validation-consistency": requireFormValidationConsistency,
    "require-callout-title-translation": requireCalloutTitleTranslation,
    // Prisma rules
    "prisma/model-pascal-case-with-map": prismaModelPascalCaseWithMap,
    "prisma/field-camel-case-with-map": prismaFieldCamelCaseWithMap,
    "prisma/consistent-timestamps": prismaConsistentTimestamps,
    "prisma/require-timestamp-fields": prismaRequireTimestampFields,
    "prisma/require-uuid-v7-ids": prismaRequireUuidV7Ids,
    "prisma/no-unused-models": prismaNoUnusedModels,
  },
}
