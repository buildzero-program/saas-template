import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import {
  SettingsPanel,
  SettingsSection,
  SettingsSectionTitle,
  SettingsSectionContent,
  SettingsRow,
  SettingsLabel,
  SettingsValue,
  SettingsAction,
} from "~/lib/ui/settings/settings-panel";

describe("SettingsPanel", () => {
  it("should render dialog when open", () => {
    render(
      <SettingsPanel open={true} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.getByText("Account")).toBeInTheDocument();
  });

  it("should not render content when closed", () => {
    render(
      <SettingsPanel open={false} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.queryByText("Account")).not.toBeInTheDocument();
  });

  it("should call onOpenChange when close button clicked", () => {
    const onOpenChange = vi.fn();

    render(
      <SettingsPanel open={true} onOpenChange={onOpenChange}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
        </SettingsSection>
      </SettingsPanel>
    );

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("should render section with title and content", () => {
    render(
      <SettingsPanel open={true} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Profile</SettingsSectionTitle>
          <SettingsSectionContent>
            <p>Profile content here</p>
          </SettingsSectionContent>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Profile content here")).toBeInTheDocument();
  });

  it("should render settings row with label and value", () => {
    render(
      <SettingsPanel open={true} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
          <SettingsSectionContent>
            <SettingsRow>
              <SettingsLabel>Email</SettingsLabel>
              <SettingsValue>user@example.com</SettingsValue>
            </SettingsRow>
          </SettingsSectionContent>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
  });

  it("should render settings row with action button", () => {
    const handleClick = vi.fn();

    render(
      <SettingsPanel open={true} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
          <SettingsSectionContent>
            <SettingsRow>
              <SettingsLabel>Email</SettingsLabel>
              <SettingsValue>user@example.com</SettingsValue>
              <SettingsAction onClick={handleClick}>Change</SettingsAction>
            </SettingsRow>
          </SettingsSectionContent>
        </SettingsSection>
      </SettingsPanel>
    );

    const changeButton = screen.getByRole("button", { name: /change/i });
    fireEvent.click(changeButton);

    expect(handleClick).toHaveBeenCalled();
  });

  it("should support custom title", () => {
    render(
      <SettingsPanel open={true} onOpenChange={() => {}} title="Preferences">
        <SettingsSection>
          <SettingsSectionTitle>Theme</SettingsSectionTitle>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.getByText("Preferences")).toBeInTheDocument();
  });

  it("should render multiple sections", () => {
    render(
      <SettingsPanel open={true} onOpenChange={() => {}}>
        <SettingsSection>
          <SettingsSectionTitle>Account</SettingsSectionTitle>
        </SettingsSection>
        <SettingsSection>
          <SettingsSectionTitle>Preferences</SettingsSectionTitle>
        </SettingsSection>
        <SettingsSection>
          <SettingsSectionTitle>Notifications</SettingsSectionTitle>
        </SettingsSection>
      </SettingsPanel>
    );

    expect(screen.getByText("Account")).toBeInTheDocument();
    expect(screen.getByText("Preferences")).toBeInTheDocument();
    expect(screen.getByText("Notifications")).toBeInTheDocument();
  });
});
