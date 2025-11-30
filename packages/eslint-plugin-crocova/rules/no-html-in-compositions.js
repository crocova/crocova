"use strict"

/**
 * ESLint rule to enforce atomic design patterns in composition components.
 * Molecules, organisms, and templates must use atomic components instead of raw HTML.
 *
 * FORBIDDEN elements (interactive/semantic):
 * button, input, textarea, select, form, label, table, thead, tbody, tr, th, td,
 * a, img, h1-h6, section, nav, header, footer, aside, main, article, ul, ol, li
 *
 * ALLOWED (layout primitives):
 * div, span, p
 *
 * Also allows SVG elements for icon implementation.
 */

// Elements that MUST use atomic components in compositions
const FORBIDDEN_ELEMENTS = new Set([
  // Interactive form elements
  "button",
  "input",
  "textarea",
  "select",
  "form",
  "label",
  // Table elements
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  // Link and media
  "a",
  "img",
  // Headings
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  // Semantic sections
  "section",
  "nav",
  "header",
  "footer",
  "aside",
  "main",
  "article",
  // Lists
  "ul",
  "ol",
  "li",
])

// Mapping from HTML elements to suggested atom names
const ELEMENT_TO_ATOM_MAP = {
  button: "Button",
  input: "Input",
  textarea: "Textarea",
  select: "Select",
  form: "Form",
  label: "Label",
  table: "Table",
  thead: "TableHeader",
  tbody: "TableBody",
  tfoot: "TableFooter",
  tr: "TableRow",
  th: "TableHead",
  td: "TableCell",
  a: "Link",
  img: "Image",
  h1: "Heading",
  h2: "Heading",
  h3: "Heading",
  h4: "Heading",
  h5: "Heading",
  h6: "Heading",
  section: "Section",
  nav: "Nav",
  header: "Header",
  footer: "Footer",
  aside: "Aside",
  main: "Main",
  article: "Article",
  ul: "List",
  ol: "List",
  li: "ListItem",
}

// Layout primitives that are allowed everywhere
const ALLOWED_ELEMENTS = new Set(["div", "span", "p"])

// SVG elements that should be allowed (commonly used in icon atoms)
const SVG_ELEMENTS = new Set([
  "svg",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
  "g",
  "defs",
  "clipPath",
  "mask",
  "use",
  "text",
  "tspan",
  "linearGradient",
  "radialGradient",
  "stop",
  "filter",
  "feBlend",
  "feColorMatrix",
  "feGaussianBlur",
  "feOffset",
  "feMerge",
  "feMergeNode",
  "foreignObject",
])

/**
 * Check if the file is a composition component (molecule, organism, or template)
 */
function isCompositionFile(filename) {
  const normalizedPath = filename.replace(/\\/g, "/")

  const isReactFile = normalizedPath.endsWith(".tsx") || normalizedPath.endsWith(".jsx")
  const isComposition =
    normalizedPath.includes("/molecules/") ||
    normalizedPath.includes("/organisms/") ||
    normalizedPath.includes("/templates/")

  return isReactFile && isComposition
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow raw HTML elements in molecules/organisms/templates - use atomic components instead",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      forbiddenHtmlElement:
        "Use <{{ atom }}> from atoms instead of raw <{{ element }}>. " +
        "Atomic design requires compositions to use atomic components.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to composition files (molecules, organisms, templates)
    if (!isCompositionFile(filename)) {
      return {}
    }

    return {
      JSXOpeningElement(node) {
        // Skip member expressions (e.g., <Icons.Home />, <React.Fragment>)
        if (node.name.type !== "JSXIdentifier") {
          return
        }

        const elementName = node.name.name

        // Skip React components (PascalCase - first letter uppercase)
        if (elementName[0] !== elementName[0].toLowerCase()) {
          return
        }

        // Skip allowed layout primitives (div, span, p)
        if (ALLOWED_ELEMENTS.has(elementName)) {
          return
        }

        // Skip SVG elements (allowed for icon implementation)
        if (SVG_ELEMENTS.has(elementName)) {
          return
        }

        // Check if this is a forbidden HTML element
        if (FORBIDDEN_ELEMENTS.has(elementName)) {
          context.report({
            node: node.name,
            messageId: "forbiddenHtmlElement",
            data: {
              element: elementName,
              atom: ELEMENT_TO_ATOM_MAP[elementName] || "appropriate atom",
            },
          })
        }
      },
    }
  },
}
