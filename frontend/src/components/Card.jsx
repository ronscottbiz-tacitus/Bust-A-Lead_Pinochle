import { SUIT_BY_KEY, CARD_BACK_IMG } from '../game/constants';

const SIZES = {
  xs: 'w-8 h-11 lg:w-10 lg:h-14 text-xs rounded',
  sm: 'w-9 h-[52px] text-[11px] rounded-md',
  md: 'w-[52px] h-[74px] text-sm rounded-lg',
  lg: 'w-[64px] h-[96px] lg:w-20 lg:h-32 text-base rounded-xl',
};

export const Card = ({
  card,
  faceDown = false,
  size = 'md',
  selected = false,
  legal = false,
  dim = false,
  onClick,
  style,
  testid,
  className = '',
}) => {
  if (faceDown || !card) {
    return (
      <div
        style={{ ...style, backgroundImage: `url(${CARD_BACK_IMG})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        data-testid={testid}
        className={`${SIZES[size]} shrink-0 border-2 border-concrete-800 shadow-lg overflow-hidden ${className}`}
      />
    );
  }
  const suit = SUIT_BY_KEY[card.suit];
  const small = size === 'xs' || size === 'sm';
  return (
    <button
      type="button"
      style={style}
      data-testid={testid}
      onClick={onClick}
      disabled={!onClick}
      className={`${SIZES[size]} shrink-0 relative bg-concrete-50 border shadow-lg flex flex-col justify-between p-1 card-lift select-none
        ${suit.text}
        ${selected ? 'ring-[3px] ring-rust-400 -translate-y-3 border-rust-400' : 'border-concrete-800'}
        ${legal ? 'ring-[3px] ring-gold-400 cursor-pointer hover:-translate-y-4 hover:scale-105' : ''}
        ${dim ? 'brightness-[0.5] saturate-50 cursor-not-allowed' : ''}
        ${className}`}
    >
      <div className="flex items-center gap-0.5 font-bold leading-none">
        <span>{card.rank}</span>
        <span>{suit.symbol}</span>
      </div>
      <div className={`text-center font-black leading-none ${small ? 'text-base flex-1 grid place-items-center' : 'text-xl sm:text-2xl'}`}>{suit.symbol}</div>
      {!small && (
        <div className="flex items-center gap-0.5 font-bold leading-none self-end rotate-180">
          <span>{card.rank}</span>
          <span>{suit.symbol}</span>
        </div>
      )}
    </button>
  );
};
