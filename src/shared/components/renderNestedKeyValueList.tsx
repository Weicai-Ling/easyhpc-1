import React from 'react';
import {
    DescriptionList,
    DescriptionListTerm,
    DescriptionListGroup,
    DescriptionListDescription
} from '@patternfly/react-core';

/**
 * Renders a nested key/value object as a horizontal description list.
 * Example: { "root": { "id": 1, "user": "abc" } }
 */
export function renderNestedKeyValueList(
    data: Record<string, Record<string, string | number>>
): React.ReactNode {
    return (
        <DescriptionList isCompact isHorizontal>
            {Object.entries(data).map(([key, value]) => (
                <DescriptionListGroup key={key}>
                    <DescriptionListTerm>{key}</DescriptionListTerm>
                    <DescriptionListDescription>
                        <DescriptionList isCompact isHorizontal>
                            {Object.entries(value).map(([subKey, subValue]) => (
                                <DescriptionListGroup key={subKey}>
                                    <DescriptionListTerm>{subKey}</DescriptionListTerm>
                                    <DescriptionListDescription>{String(subValue)}</DescriptionListDescription>
                                </DescriptionListGroup>
                            ))}
                        </DescriptionList>
                    </DescriptionListDescription>
                </DescriptionListGroup>
            ))}
        </DescriptionList>
    );
}
