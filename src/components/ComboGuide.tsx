import { heroComboPreview, type BrawlState } from "@/game/brawl";
import { comboOrder, comboPrefixLength, meleeCombos } from "@/game/meleeCombo";

const keyboard = { punch: "J", kick: "K" };
const touch = { punch: "Pukul", kick: "Tendang" };

export function ComboGuide({ state }: { state: BrawlState }) {
  const { moves, completed } = heroComboPreview(state);
  return <section className="combo-guide" aria-label="Panduan kombo">
    <div className="combo-heading"><strong>Kombo</strong><span>Tekan beruntun</span></div>
    <ul>
      {comboOrder.map((id) => {
        const combo = meleeCombos[id];
        const active = id === completed;
        const filled = active ? combo.moves.length : comboPrefixLength(moves, combo.moves);
        return <li key={id} data-completed={active}>
          <span className="combo-sequence">
            {combo.moves.map((move, index) => <kbd key={index} data-filled={index < filled}>
              <span className="combo-keyboard">{keyboard[move]}</span>
              <span className="combo-touch">{touch[move]}</span>
            </kbd>)}
          </span>
          <span>{combo.name}</span>
        </li>;
      })}
    </ul>
    <div className="combo-confirmation" role="status">{completed ? `${meleeCombos[completed].name} aktif` : ""}</div>
  </section>;
}
