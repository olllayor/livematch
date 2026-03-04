import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { EntityAvatar } from "@/components/ui/entity-avatar";

describe("EntityAvatar", () => {
  it("falls back to initials when the image fails to load", () => {
    render(
      <EntityAvatar
        name="Arsenal FC"
        imageUrl="https://sportsrc.org/img/score/does-not-exist.png"
        alt="Arsenal crest"
      />,
    );

    const image = screen.getByAltText("Arsenal crest");
    fireEvent.error(image);

    expect(screen.getByText("AF")).toBeInTheDocument();
  });
});
