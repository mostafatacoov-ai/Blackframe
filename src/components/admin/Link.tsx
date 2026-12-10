'use client';

import { useState, type ComponentProps } from 'react';
import NextLink from 'next/link';

/**
 * A link that prepares its page when someone points at it or tabs to it. The default is to prepare every link
 * on the screen, which for a list means dozens of requests and database queries per page view.
 */
export default function Link({ onMouseEnter, onFocus, onTouchStart, ...props }: Omit<ComponentProps<typeof NextLink>, 'prefetch'>) {
  const [wanted, setWanted] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={wanted ? null : false}
      onMouseEnter={(event) => {
        setWanted(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setWanted(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setWanted(true);
        onTouchStart?.(event);
      }}
    />
  );
}
