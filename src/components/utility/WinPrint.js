import { MdPictureAsPdf } from "react-icons/md";
import useResumeStore from "../../store/useResumeStore";

const WinPrint = () => {
  const print = () => window.print();
  const { brandColor } = useResumeStore();

  return (
    <button
      aria-label="Download Resume"
      className="exclude-print fixed bottom-5 right-10 font-bold rounded-full bg-white shadow-lg border-2 border-white"
      style={{ backgroundColor: 'var(--input-title-color)' }}
      onClick={print}
    >
      <MdPictureAsPdf
        className="w-10 h-10 p-2"
        color={brandColor}
        title="Download Resume"
      />
    </button>
  );
};

export default WinPrint;
