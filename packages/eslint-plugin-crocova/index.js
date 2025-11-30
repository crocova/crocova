"use strict"

const noPrismaInServices = require("./rules/no-prisma-in-services")
const noPrismaInControllers = require("./rules/no-prisma-in-controllers")
const noRepositoriesInControllers = require("./rules/no-repositories-in-controllers")
const requireDtoInApiClient = require("./rules/require-dto-in-api-client")

module.exports = {
  meta: {
    name: "eslint-plugin-crocova",
    version: "1.2.0",
  },
  rules: {
    "no-prisma-in-services": noPrismaInServices,
    "no-prisma-in-controllers": noPrismaInControllers,
    "no-repositories-in-controllers": noRepositoriesInControllers,
    "require-dto-in-api-client": requireDtoInApiClient,
  },
}
