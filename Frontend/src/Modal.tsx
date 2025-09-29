import'./App.css';

// Define the data structure for the item the Modal displays
interface ScrapedItem {
    title: string;
    tag: string; // The HTML tag (h1, p, li, etc.)
    fullText: string; // The complete text content
}

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: ScrapedItem | null;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, item }) => {
    if (!isOpen || !item) return null;


    // Determine a simple class for the tag pill (no new styling logic added)
    let tagPillClass = 'modal-tag-pill'; 

    return (
        // The overlay element
        <div className="modal-overlay" onClick={onClose}> 
            {/* The inner content element */}
            <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
                
                {/* Modal Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Full Content Detail</h2>
                    <span className={tagPillClass}>
                        Tag: &lt;{item.tag}&gt;
                    </span>
                </div>

                {/* Content Body */}
                <div className="modal-body-scroll">
                    <p className="modal-content-text">
                        {item.fullText}
                    </p>
                </div>

                {/* Footer and Close Button */}
                <div className="modal-footer">
                    <button 
                        onClick={onClose} 
                        className="modal-close-button"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Modal;