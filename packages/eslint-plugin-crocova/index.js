"use strict"

const noPrismaInServices = require("./rules/no-prisma-in-services")
const noPrismaInControllers = require("./rules/no-prisma-in-controllers")
const noRepositoriesInControllers = require("./rules/no-repositories-in-controllers")
const requireDtoInApiClient = require("./rules/require-dto-in-api-client")
const noHtmlInCompositions = require("./rules/no-html-in-compositions")
const noHardcodedText = require("./rules/no-hardcoded-text")
const noDirectCompositionImports = require("./rules/no-direct-composition-imports")
const requireTranslationKeysExist = require("./rules/require-translation-keys-exist")

module.exports = {
  meta: {
    name: "eslint-plugin-crocova",
    version: "1.6.0",
  },
  rules: {
    "no-prisma-in-services": noPrismaInServices,
    "no-prisma-in-controllers": noPrismaInControllers,
    "no-repositories-in-controllers": noRepositoriesInControllers,
    "require-dto-in-api-client": requireDtoInApiClient,
    "no-html-in-compositions": noHtmlInCompositions,
    "no-hardcoded-text": noHardcodedText,
    "no-direct-composition-imports": noDirectCompositionImports,
    "require-translation-keys-exist": requireTranslationKeysExist,
  },
}
