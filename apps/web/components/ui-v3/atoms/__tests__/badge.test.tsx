/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge, RoleBadge, StatusBadge } from "../badge"

describe("Badge", () => {
  it("renders children correctly", () => {
    render(<Badge>Test Badge</Badge>)
    expect(screen.getByText("Test Badge")).toBeInTheDocument()
  })

  it("applies neutral variant by default", () => {
    render(<Badge>Default</Badge>)
    expect(screen.getByText("Default")).toHaveClass("bg-gray-100")
    expect(screen.getByText("Default")).toHaveClass("text-gray-700")
  })

  it("applies sm size by default", () => {
    render(<Badge>Small</Badge>)
    expect(screen.getByText("Small")).toHaveClass("text-xs")
    expect(screen.getByText("Small")).toHaveClass("px-2")
  })

  it("applies md size classes", () => {
    render(<Badge size="md">Medium</Badge>)
    expect(screen.getByText("Medium")).toHaveClass("text-sm")
    expect(screen.getByText("Medium")).toHaveClass("px-2.5")
  })

  it("applies custom className", () => {
    render(<Badge className="custom-class">Custom</Badge>)
    expect(screen.getByText("Custom")).toHaveClass("custom-class")
  })

  describe("generic variants", () => {
    it("applies success variant", () => {
      render(<Badge variant="success">Success</Badge>)
      expect(screen.getByText("Success")).toHaveClass("bg-green-100")
      expect(screen.getByText("Success")).toHaveClass("text-green-700")
    })

    it("applies warning variant", () => {
      render(<Badge variant="warning">Warning</Badge>)
      expect(screen.getByText("Warning")).toHaveClass("bg-amber-100")
      expect(screen.getByText("Warning")).toHaveClass("text-amber-700")
    })

    it("applies error variant", () => {
      render(<Badge variant="error">Error</Badge>)
      expect(screen.getByText("Error")).toHaveClass("bg-red-100")
      expect(screen.getByText("Error")).toHaveClass("text-red-700")
    })

    it("applies info variant", () => {
      render(<Badge variant="info">Info</Badge>)
      expect(screen.getByText("Info")).toHaveClass("bg-blue-100")
      expect(screen.getByText("Info")).toHaveClass("text-blue-700")
    })
  })

  describe("role variants", () => {
    it("applies OWNER variant", () => {
      render(<Badge variant="OWNER">Owner</Badge>)
      expect(screen.getByText("Owner")).toHaveClass("bg-purple-100")
    })

    it("applies ADMIN variant", () => {
      render(<Badge variant="ADMIN">Admin</Badge>)
      expect(screen.getByText("Admin")).toHaveClass("bg-blue-100")
    })

    it("applies MEMBER variant", () => {
      render(<Badge variant="MEMBER">Member</Badge>)
      expect(screen.getByText("Member")).toHaveClass("bg-gray-100")
    })

    it("applies VIEWER variant", () => {
      render(<Badge variant="VIEWER">Viewer</Badge>)
      expect(screen.getByText("Viewer")).toHaveClass("bg-amber-100")
    })
  })

  describe("status variants", () => {
    it("applies PENDING variant", () => {
      render(<Badge variant="PENDING">Pending</Badge>)
      expect(screen.getByText("Pending")).toHaveClass("bg-amber-100")
    })

    it("applies ACCEPTED variant", () => {
      render(<Badge variant="ACCEPTED">Accepted</Badge>)
      expect(screen.getByText("Accepted")).toHaveClass("bg-green-100")
    })

    it("applies EXPIRED variant", () => {
      render(<Badge variant="EXPIRED">Expired</Badge>)
      expect(screen.getByText("Expired")).toHaveClass("bg-gray-100")
    })

    it("applies REVOKED variant", () => {
      render(<Badge variant="REVOKED">Revoked</Badge>)
      expect(screen.getByText("Revoked")).toHaveClass("bg-red-100")
    })

    it("applies ACTIVE variant", () => {
      render(<Badge variant="ACTIVE">Active</Badge>)
      expect(screen.getByText("Active")).toHaveClass("bg-green-100")
    })

    it("applies SUSPENDED variant", () => {
      render(<Badge variant="SUSPENDED">Suspended</Badge>)
      expect(screen.getByText("Suspended")).toHaveClass("bg-red-100")
    })
  })
})

describe("RoleBadge", () => {
  it("renders role as children", () => {
    render(<RoleBadge role="OWNER" />)
    expect(screen.getByText("OWNER")).toBeInTheDocument()
  })

  it("applies role variant styling", () => {
    render(<RoleBadge role="ADMIN" />)
    expect(screen.getByText("ADMIN")).toHaveClass("bg-blue-100")
  })

  it("supports size prop", () => {
    render(<RoleBadge role="MEMBER" size="md" />)
    expect(screen.getByText("MEMBER")).toHaveClass("text-sm")
  })

  it("supports className prop", () => {
    render(<RoleBadge role="VIEWER" className="custom-class" />)
    expect(screen.getByText("VIEWER")).toHaveClass("custom-class")
  })
})

describe("StatusBadge", () => {
  it("renders status as children", () => {
    render(<StatusBadge status="PENDING" />)
    expect(screen.getByText("PENDING")).toBeInTheDocument()
  })

  it("applies status variant styling", () => {
    render(<StatusBadge status="ACTIVE" />)
    expect(screen.getByText("ACTIVE")).toHaveClass("bg-green-100")
  })

  it("supports size prop", () => {
    render(<StatusBadge status="SUSPENDED" size="md" />)
    expect(screen.getByText("SUSPENDED")).toHaveClass("text-sm")
  })

  it("supports className prop", () => {
    render(<StatusBadge status="EXPIRED" className="custom-class" />)
    expect(screen.getByText("EXPIRED")).toHaveClass("custom-class")
  })
})
