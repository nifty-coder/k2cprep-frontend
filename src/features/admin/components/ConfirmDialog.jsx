import React, { useEffect, useRef } from 'react';
import { dangerBtn, secondaryBtn } from './adminStyles';

const ConfirmDialog = ({ dialog, onClose }) => {
    const boxRef = useRef(null);
    useEffect(() => {
        if (!dialog) return undefined;
        boxRef.current?.querySelector('button')?.focus();
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [dialog, onClose]);
    if (!dialog) return null;
    // `choices` lets a dialog offer more than one action; the default is a single confirm button.
    const choices = dialog.choices || [{ label: dialog.confirmLabel, onClick: dialog.onConfirm, danger: true }];
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div ref={boxRef} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body"
                className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
                <h2 id="confirm-title" className="text-xl font-black text-primary">{dialog.title}</h2>
                <p id="confirm-body" className="text-gray-700 break-words">{dialog.message}</p>
                <div className="flex flex-wrap justify-end gap-3">
                    {!dialog.hideCancel && (
                        <button type="button" onClick={onClose} className={secondaryBtn}>{dialog.cancelLabel || 'Cancel'}</button>
                    )}
                    {choices.map((choice) => (
                        <button key={choice.label} type="button" onClick={() => { onClose(); choice.onClick(); }}
                            className={choice.danger ? dangerBtn : secondaryBtn}>
                            {choice.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
