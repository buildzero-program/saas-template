import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import {
  BottomSheet,
  BottomSheetTrigger,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHandle,
} from "~/components/ui/bottom-sheet";

describe("BottomSheet", () => {
  it("should render trigger element", () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open Sheet</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Test Title</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    expect(screen.getByText("Open Sheet")).toBeInTheDocument();
  });

  it("should open content when trigger clicked", async () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open Sheet</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Sheet Content</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open Sheet"));

    expect(await screen.findByText("Sheet Content")).toBeInTheDocument();
  });

  it("should render handle for swipe gestures", async () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetHandle />
          <BottomSheetTitle>Content</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open"));

    const handle = await screen.findByRole("button", {
      name: /drag to resize/i,
    });
    expect(handle).toBeInTheDocument();
  });

  it("should render header with title and description", async () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Title</BottomSheetTitle>
            <BottomSheetDescription>Description text</BottomSheetDescription>
          </BottomSheetHeader>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open"));

    expect(await screen.findByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Description text")).toBeInTheDocument();
  });

  it("should render footer content", async () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Content</BottomSheetTitle>
          <BottomSheetFooter>Footer Content</BottomSheetFooter>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open"));

    expect(await screen.findByText("Footer Content")).toBeInTheDocument();
  });

  it("should support controlled open state", async () => {
    const onOpenChange = vi.fn();

    render(
      <BottomSheet open={true} onOpenChange={onOpenChange}>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Controlled Content</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    expect(await screen.findByText("Controlled Content")).toBeInTheDocument();
  });

  it("should support snap points", async () => {
    render(
      <BottomSheet snapPoints={[0.5, 1]}>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Snap Content</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open"));

    expect(await screen.findByText("Snap Content")).toBeInTheDocument();
  });

  it("should render with custom className", async () => {
    render(
      <BottomSheet>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetContent className="custom-class">
          <BottomSheetTitle>Styled Content</BottomSheetTitle>
        </BottomSheetContent>
      </BottomSheet>
    );

    fireEvent.click(screen.getByText("Open"));

    const content = await screen.findByText("Styled Content");
    expect(content.closest("[role='dialog']")).toHaveClass("custom-class");
  });
});
