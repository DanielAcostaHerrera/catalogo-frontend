import React, { useState } from "react";

export default function Paginacion({ page, totalPages, onPageChange }) {
    const [inputPage, setInputPage] = useState("");

    const getPages = () => {
        if (totalPages <= 10) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const pages = [1];
        let start = Math.max(2, page - 4);
        let end = Math.min(totalPages - 1, page + 4);

        if (page <= 5) {
            start = 2;
            end = 9;
        } else if (page >= totalPages - 4) {
            start = totalPages - 8;
            end = totalPages - 1;
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        pages.push(totalPages);

        // Asegurar máximo 10 opciones (1 + intermedias + última)
        if (pages.length > 10) {
            const trimmed = [pages[0]];
            const middle = pages.slice(1, -1);
            const firstPart = middle.slice(0, 4);
            const lastPart = middle.slice(-4);
            return [...trimmed, ...firstPart, ...lastPart, pages[pages.length - 1]];
        }

        return pages;
    };

    const pages = getPages();

    const handleGo = () => {
        const trimmed = String(inputPage).trim();
        if (!trimmed) return;

        const num = parseInt(trimmed, 10);
        if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
            onPageChange(num);
            setInputPage("");
        }
    };

    if (totalPages <= 1) return null;

    return (
        <div className="paginacion-container">
            {/* FILA 1: botones de página */}
            <div className="paginacion-botones">
                <button
                    className="paginacion-btn"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page <= 1}
                    aria-label="Página anterior"
                >
                    ‹
                </button>

                {pages.map((p, idx) => {
                    const prev = pages[idx - 1];
                    const showEllipsis = prev && p - prev > 1;
                    return (
                        <React.Fragment key={p}>
                            {showEllipsis && (
                                <span className="paginacion-ellipsis">…</span>
                            )}
                            <button
                                className={`paginacion-btn ${
                                    p === page ? "paginacion-btn-activo" : ""
                                }`}
                                onClick={() => onPageChange(p)}
                                aria-current={p === page ? "page" : undefined}
                            >
                                {p}
                            </button>
                        </React.Fragment>
                    );
                })}

                <button
                    className="paginacion-btn"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= totalPages}
                    aria-label="Página siguiente"
                >
                    ›
                </button>
            </div>

            {/* FILA 2: Página X de Y */}
            <div className="paginacion-info">
                Página {page} de {totalPages}
            </div>

            {/* FILA 3: input + Ir */}
            <div className="paginacion-ir">
                <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={inputPage}
                    onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value)) {
                            const num = parseInt(value, 10);
                            if (value === "" || (num >= 1 && num <= totalPages)) {
                                setInputPage(value);
                            }
                        }
                    }}
                    className="paginacion-input"
                    placeholder="Ir a página..."
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleGo();
                        }
                    }}
                    aria-label="Ingresar número de página"
                />
                <button
                    className="paginacion-btn paginacion-btn-ir"
                    onClick={handleGo}
                >
                    Ir
                </button>
            </div>
        </div>
    );
}