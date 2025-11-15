import { SceneCard } from "../scene-card";

export default function SceneCardExample() {
  const mockScene = {
    id: "1",
    number: 1,
    heading: "INT. COFFEE SHOP - DAY",
    elements: [],
    pageLength: 2.5,
  };

  return (
    <div className="p-4 space-y-2">
      <SceneCard scene={mockScene} isActive={false} onClick={() => console.log("Scene clicked")} />
      <SceneCard scene={{ ...mockScene, id: "2", number: 2, heading: "EXT. PARK - SUNSET" }} isActive={true} onClick={() => console.log("Scene 2 clicked")} />
    </div>
  );
}
