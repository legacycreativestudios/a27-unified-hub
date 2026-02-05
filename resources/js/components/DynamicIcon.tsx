import { LucideProps } from 'lucide-react';
import * as Icons from 'lucide-react';
import { memo } from 'react';

interface DynamicIconProps extends Omit<LucideProps, 'ref'> {
    name: string;
}

const DynamicIcon = memo(({ name, ...props }: DynamicIconProps) => {
    // Access the icon component from the Icons object using the name
    // Lucide exports are typically PascalCase (e.g. Activity, Briefcase)
    // We should try to normalize the input name to PascalCase

    const formattedName = name
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('') as keyof typeof Icons;

    const IconComponent = Icons[formattedName] as React.ElementType;

    if (!IconComponent) {
        return null;
    }

    return <IconComponent {...props} />;
});

export default DynamicIcon;
