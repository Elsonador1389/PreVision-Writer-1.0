import { CharacterItem } from "../character-item";

export default function CharacterItemExample() {
  const mockCharacters = [
    { id: "1", name: "SARAH", dialogueCount: 45, scenesAppeared: 12 },
    { id: "2", name: "MIKE", dialogueCount: 38, scenesAppeared: 10 },
    { id: "3", name: "DETECTIVE GARCIA", dialogueCount: 22, scenesAppeared: 6 },
  ];

  return (
    <div className="p-4 space-y-2 bg-sidebar">
      {mockCharacters.map((char, idx) => (
        <CharacterItem
          key={char.id}
          character={char}
          isActive={idx === 0}
          onClick={() => console.log("Character clicked:", char.name)}
        />
      ))}
    </div>
  );
}
