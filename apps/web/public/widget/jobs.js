/* global document, fetch */
/**
 * Crocova Jobs Widget
 *
 * Embeddable widget that displays job listings from Crocova
 *
 * Usage:
 * <div id="crocova-jobs-widget"
 *   data-org="organization-slug"
 *   data-theme="light"
 *   data-show-filters="true"
 *   data-group-by="none"
 *   data-primary-color="#6366f1"
 * ></div>
 * <script src="https://app.crocova.com/widget/jobs.js" async></script>
 */
;(function () {
  "use strict"

  // Find the widget container
  const container = document.getElementById("crocova-jobs-widget")
  if (!container) {
    console.error("Crocova Jobs Widget: Container element not found")
    return
  }

  // Parse configuration from data attributes
  const config = {
    org: container.dataset.org,
    theme: container.dataset.theme || "light",
    showFilters: container.dataset.showFilters !== "false",
    groupBy: container.dataset.groupBy || "none",
    primaryColor: container.dataset.primaryColor || "#6366f1",
  }

  if (!config.org) {
    console.error("Crocova Jobs Widget: Missing data-org attribute")
    container.innerHTML =
      '<p style="color: red;">Widget configuration error: Missing organization ID</p>'
    return
  }

  // Determine the API base URL
  const scriptSrc = document.currentScript?.src || ""
  const baseUrl = scriptSrc.replace("/widget/jobs.js", "") || "https://app.crocova.com"
  const apiUrl = baseUrl.replace(/^https?:\/\/[^/]+/, (match) => {
    // Convert web URL to API URL if needed (for local development)
    if (match.includes("localhost:3000")) {
      return match.replace(":3000", ":5001")
    }
    return match.replace("app.", "api.")
  })

  // Theme colors
  const isDark = config.theme === "dark"
  const colors = {
    bg: isDark ? "#1f2937" : "#ffffff",
    bgSecondary: isDark ? "#374151" : "#f9fafb",
    text: isDark ? "#f3f4f6" : "#111827",
    textSecondary: isDark ? "#9ca3af" : "#6b7280",
    border: isDark ? "#4b5563" : "#e5e7eb",
    primary: config.primaryColor,
  }

  // Inject styles
  const styleId = "crocova-jobs-widget-styles"
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style")
    style.id = styleId
    style.textContent = `
      .crocova-widget {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        font-size: 14px;
        line-height: 1.5;
      }
      .crocova-widget * {
        box-sizing: border-box;
      }
      .crocova-widget-search {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid ${colors.border};
        border-radius: 8px;
        background: ${colors.bg};
        color: ${colors.text};
        font-size: 14px;
        margin-bottom: 16px;
      }
      .crocova-widget-search:focus {
        outline: none;
        border-color: ${colors.primary};
        box-shadow: 0 0 0 2px ${colors.primary}33;
      }
      .crocova-widget-group-title {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: ${colors.textSecondary};
        margin: 16px 0 8px;
      }
      .crocova-widget-job {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        background: ${colors.bg};
        border: 1px solid ${colors.border};
        border-radius: 8px;
        margin-bottom: 8px;
        text-decoration: none;
        color: inherit;
        transition: border-color 0.15s, box-shadow 0.15s;
      }
      .crocova-widget-job:hover {
        border-color: ${colors.primary};
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      }
      .crocova-widget-job-title {
        font-weight: 500;
        color: ${colors.text};
        margin-bottom: 4px;
      }
      .crocova-widget-job-meta {
        font-size: 12px;
        color: ${colors.textSecondary};
      }
      .crocova-widget-job-arrow {
        color: ${colors.textSecondary};
        transition: transform 0.15s;
      }
      .crocova-widget-job:hover .crocova-widget-job-arrow {
        transform: translateX(3px);
        color: ${colors.primary};
      }
      .crocova-widget-empty {
        text-align: center;
        padding: 32px;
        color: ${colors.textSecondary};
        background: ${colors.bgSecondary};
        border-radius: 8px;
      }
      .crocova-widget-loading {
        text-align: center;
        padding: 32px;
        color: ${colors.textSecondary};
      }
      .crocova-widget-error {
        text-align: center;
        padding: 32px;
        color: #ef4444;
        background: #fef2f2;
        border-radius: 8px;
      }
      .crocova-widget-powered {
        text-align: center;
        margin-top: 16px;
        font-size: 11px;
        color: ${colors.textSecondary};
      }
      .crocova-widget-powered a {
        color: ${colors.primary};
        text-decoration: none;
      }
      .crocova-widget-powered a:hover {
        text-decoration: underline;
      }
    `
    document.head.appendChild(style)
  }

  // Initialize widget
  container.className = "crocova-widget"
  container.style.backgroundColor = colors.bg
  container.innerHTML = '<div class="crocova-widget-loading">Loading jobs...</div>'

  // Fetch jobs from API
  fetch(`${apiUrl}/public/careers/${config.org}/jobs`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch jobs")
      }
      return response.json()
    })
    .then((jobs) => {
      renderWidget(jobs)
    })
    .catch((error) => {
      console.error("Crocova Jobs Widget:", error)
      container.innerHTML =
        '<div class="crocova-widget-error">Unable to load jobs. Please try again later.</div>'
    })

  function renderWidget(jobs) {
    let html = ""

    // Search input
    if (config.showFilters) {
      html +=
        '<input type="text" class="crocova-widget-search" placeholder="Search positions..." id="crocova-jobs-search" />'
    }

    // Jobs container
    html += '<div id="crocova-jobs-list"></div>'

    // Powered by
    html += `<div class="crocova-widget-powered">Powered by <a href="https://crocova.com" target="_blank" rel="noopener noreferrer">Crocova</a></div>`

    container.innerHTML = html

    // Render jobs
    const listContainer = document.getElementById("crocova-jobs-list")
    renderJobs(jobs, listContainer)

    // Search functionality
    if (config.showFilters) {
      const searchInput = document.getElementById("crocova-jobs-search")
      searchInput.addEventListener("input", function (e) {
        const query = e.target.value.toLowerCase()
        const filtered = jobs.filter((job) => {
          return (
            job.title.toLowerCase().includes(query) ||
            (job.departmentName && job.departmentName.toLowerCase().includes(query)) ||
            job.locations.some(
              (loc) =>
                (loc.cityName && loc.cityName.toLowerCase().includes(query)) ||
                loc.countryName.toLowerCase().includes(query)
            )
          )
        })
        renderJobs(filtered, listContainer)
      })
    }
  }

  function renderJobs(jobs, container) {
    if (jobs.length === 0) {
      container.innerHTML =
        '<div class="crocova-widget-empty">No open positions at the moment.</div>'
      return
    }

    // Group jobs if needed
    function getGroupedJobs() {
      if (config.groupBy === "department") {
        return groupByKey(jobs, "departmentName", "Other")
      }
      if (config.groupBy === "location") {
        return groupByLocation(jobs)
      }
      return null
    }
    const grouped = getGroupedJobs()

    let html = ""

    if (grouped) {
      Object.entries(grouped).forEach(([group, groupJobs]) => {
        html += `<div class="crocova-widget-group-title">${escapeHtml(group)}</div>`
        groupJobs.forEach((job) => {
          html += renderJobCard(job)
        })
      })
    } else {
      jobs.forEach((job) => {
        html += renderJobCard(job)
      })
    }

    container.innerHTML = html
  }

  function renderJobCard(job) {
    const location = formatLocation(job.locations)
    const jobUrl = `${baseUrl}/en/jobs/${job.id}`

    return `
      <a href="${jobUrl}" target="_blank" rel="noopener noreferrer" class="crocova-widget-job">
        <div>
          <div class="crocova-widget-job-title">${escapeHtml(job.title)}</div>
          <div class="crocova-widget-job-meta">
            ${job.departmentName ? escapeHtml(job.departmentName) + " &middot; " : ""}${escapeHtml(location)}
          </div>
        </div>
        <svg class="crocova-widget-job-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 5l7 7-7 7"/>
        </svg>
      </a>
    `
  }

  function formatLocation(locations) {
    if (!locations || locations.length === 0) return ""
    const loc = locations[0]
    if (loc.isRemote) return "Remote"
    return loc.cityName ? `${loc.cityName}, ${loc.countryName}` : loc.countryName
  }

  function groupByKey(jobs, key, defaultValue) {
    return jobs.reduce((acc, job) => {
      const groupKey = job[key] || defaultValue
      if (!acc[groupKey]) acc[groupKey] = []
      acc[groupKey].push(job)
      return acc
    }, {})
  }

  function groupByLocation(jobs) {
    return jobs.reduce((acc, job) => {
      const loc = job.locations && job.locations[0]
      function getLocationKey() {
        if (!loc) return "Other"
        if (loc.isRemote) return "Remote"
        return loc.countryName
      }
      const groupKey = getLocationKey()
      if (!acc[groupKey]) acc[groupKey] = []
      acc[groupKey].push(job)
      return acc
    }, {})
  }

  function escapeHtml(str) {
    if (!str) return ""
    const div = document.createElement("div")
    div.textContent = str
    return div.innerHTML
  }
})()
