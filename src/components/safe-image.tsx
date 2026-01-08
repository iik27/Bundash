
"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";
import { ImageOff } from "lucide-react";

interface SafeImageProps extends ImageProps {
  wrapperClassName?: string;
}

const SafeImage = (props: SafeImageProps) => {
  const { src, alt, className, wrapperClassName, ...rest } = props;
  const [hasError, setHasError] = useState(false);

  return (
    <div className={cn("relative w-full h-full", wrapperClassName)}>
      {hasError ? (
        <div className="w-full h-full flex items-center justify-center bg-muted/50 rounded-lg">
          <ImageOff className="w-1/2 h-1/2 text-muted-foreground" />
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          className={cn(className)}
          onError={() => setHasError(true)}
          {...rest}
        />
      )}
    </div>
  );
};

export default SafeImage;
