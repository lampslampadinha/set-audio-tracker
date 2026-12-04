import SlotEditor from "../components/SlotEditor.jsx";

// Every slot fully open, so all fields can be edited without expanding anything.
export default function CardsView({ slots, ctx }) {
  return (
    <div className="space-y-2">
      {slots.map((s) => <SlotEditor key={s.id} s={s} ctx={ctx} />)}
    </div>
  );
}
