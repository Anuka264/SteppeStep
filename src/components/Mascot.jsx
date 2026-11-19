export default function Mascot({ className = "" }) {
  return <span className={"mascot-mark " + className} role="img" aria-label="SteppeStep mascot">
    <i className="mascot-sun" />
    <i className="mascot-peak mascot-peak-back" />
    <i className="mascot-peak mascot-peak-front" />
    <b className="mascot-face">•ᴗ•</b>
  </span>;
}
