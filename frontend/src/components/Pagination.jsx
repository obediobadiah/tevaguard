import React from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';

const Pagination = ({ currentPage, totalPages, onPageChange, compact = false }) => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxPagesToShow = compact ? 3 : 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }

    const btnSize = compact ? "w-8 h-8 lg:w-9 lg:h-9" : "w-10 h-10 lg:w-12 lg:h-12";
    const containerGap = compact ? "gap-1" : "gap-2";
    const textSize = compact ? "text-[8px] lg:text-[9px]" : "text-[10px] lg:text-xs";

    return (
        <div className={`flex items-center justify-center ${containerGap} ${compact ? 'mt-4' : 'mt-10'}`}>
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`${btnSize} rounded-xl flex items-center justify-center border border-border/50 text-muted-foreground transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-30 disabled:pointer-events-none group`}
            >
                <MdChevronLeft className={`${compact ? 'text-lg' : 'text-xl'} group-hover:-translate-x-0.5 transition-transform`} />
            </button>

            <div className={`flex items-center ${containerGap}`}>
                {!compact && startPage > 1 && (
                    <>
                        <button
                            onClick={() => onPageChange(1)}
                            className={`${btnSize} rounded-xl flex items-center justify-center ${textSize} font-black uppercase transition-all bg-white border border-border/50 text-muted-foreground hover:bg-slate-50`}
                        >
                            1
                        </button>
                        {startPage > 2 && <span className="text-muted-foreground opacity-30 font-black text-[10px]">..</span>}
                    </>
                )}

                {pages.map(page => (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`${btnSize} rounded-xl flex items-center justify-center ${textSize} font-black uppercase transition-all ${currentPage === page
                            ? 'bg-primary text-white shadow-lg shadow-primary/20 border-transparent transform scale-110'
                            : 'bg-white border border-border/50 text-muted-foreground hover:bg-slate-50'
                            }`}
                    >
                        {page.toString().padStart(2, '0')}
                    </button>
                ))}

                {!compact && endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && <span className="text-muted-foreground opacity-30 font-black text-[10px]">..</span>}
                        <button
                            onClick={() => onPageChange(totalPages)}
                            className={`${btnSize} rounded-xl flex items-center justify-center ${textSize} font-black uppercase transition-all bg-white border border-border/50 text-muted-foreground hover:bg-slate-50`}
                        >
                            {totalPages.toString().padStart(2, '0')}
                        </button>
                    </>
                )}
            </div>

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`${btnSize} rounded-xl flex items-center justify-center border border-border/50 text-muted-foreground transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-30 disabled:pointer-events-none group`}
            >
                <MdChevronRight className={`${compact ? 'text-lg' : 'text-xl'} group-hover:translate-x-0.5 transition-transform`} />
            </button>
        </div>
    );
};

export default Pagination;
