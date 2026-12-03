interface CardVisualProps {
  imageUrl?: string;
  alt: string;
  emoji: string;
  /** Emoji size class when no picture exists. */
  emojiClassName?: string;
}

/** Shows the card picture, or a large emoji on a soft background when the topic has no picture. */
export function CardVisual({ imageUrl, alt, emoji, emojiClassName = 'text-6xl' }: CardVisualProps) {
  if (imageUrl) {
    return (
      <img src={imageUrl} alt={alt} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full min-h-[inherit] flex items-center justify-center bg-gradient-to-br from-[#EEF6EA] to-[#FFF8DC]"
    >
      <span className={emojiClassName} aria-hidden="true">
        {emoji}
      </span>
    </div>
  );
}
