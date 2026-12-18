/**
 * A2UI v1.0 catalog backed by Astryx components.
 *
 * Each entry pairs an A2UI API (zod schema = what the agent may send) with a
 * React implementation that renders the matching Astryx component. Only what is
 * registered here can be placed by an agent, so keep the list short and add
 * components deliberately.
 */
import { useState } from 'react'
import { z } from 'zod'
import { Catalog } from '@a2ui/web_core'
import {
  ActionSchema,
  CheckRuleSchema,
  ChildListSchema,
  ChildSchema,
  DynamicBooleanSchema,
  DynamicStringSchema,
  type ResolvedChildRef,
} from '@a2ui/web_core/v1_0'
import { BASIC_FUNCTIONS } from '@a2ui/web_core/catalogs/basic/v1'
import { createComponentImplementation } from '@a2ui/react'
import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Selector } from '@astryxdesign/core/Selector'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'

// TODO: replace with a URI your team owns before agents depend on it. It need not resolve.
export const ASTRYX_CATALOG_ID = 'https://example.com/astryx-a2ui/catalogs/astryx/v1/catalog.json'

// ---- shared schema pieces (the "REF:...|" prefix is how web_core names $defs in the JSON export)

const dynString = (description: string) => DynamicStringSchema.describe(`REF:#/$defs/DynamicString|${description}`)
const dynBool = (description: string) => DynamicBooleanSchema.describe(`REF:#/$defs/DynamicBoolean|${description}`)
const children = ChildListSchema.describe(
  'REF:#/$defs/ChildList|Child component IDs, or a template object to repeat a child over a data list.',
)
const singleChild = ChildSchema.describe(
  'REF:#/$defs/Child|The ID of the single child. To show several, wrap them in a Column and pass its ID.',
)
const action = ActionSchema.describe('REF:#/$defs/Action|What happens on click.')
const checks = z
  .array(CheckRuleSchema.describe('REF:#/$defs/CheckRule'))
  .describe('Validation rules; the field shows the first failing message.')
  .optional()

// Named spacing steps instead of Astryx's numeric scale: easier for a model to pick well.
const GAP = { none: 0, xs: 1, sm: 2, md: 3, lg: 4, xl: 6 } as const
const gap = z.enum(['none', 'xs', 'sm', 'md', 'lg', 'xl']).describe('Space between children.').optional()

type ChildRef = string | ResolvedChildRef
const renderChildren = (
  list: ChildRef[] | undefined,
  buildChild: (id: string, basePath?: string) => React.ReactNode,
) => list?.map((c) => (typeof c === 'string' ? buildChild(c) : buildChild(c.id, c.basePath)))

// ---- layout

export const ColumnApi = {
  name: 'Column',
  schema: z
    .object({
      children,
      gap,
      align: z.enum(['start', 'center', 'end', 'stretch']).describe('Horizontal alignment of children.').optional(),
    })
    .strict(),
}
export const AstryxColumn = createComponentImplementation(ColumnApi, ({ props, buildChild }) => (
  <VStack gap={GAP[props.gap ?? 'md']} hAlign={props.align ?? 'stretch'}>
    {renderChildren(props.children, buildChild)}
  </VStack>
))

export const RowApi = {
  name: 'Row',
  schema: z
    .object({
      children,
      gap,
      justify: z
        .enum(['start', 'center', 'end', 'between'])
        .describe("Horizontal arrangement. 'between' pushes items to both edges.")
        .optional(),
      align: z.enum(['start', 'center', 'end', 'stretch']).describe('Vertical alignment of children.').optional(),
      wrap: z.boolean().describe('Let children wrap onto new lines on narrow screens.').optional(),
    })
    .strict(),
}
export const AstryxRow = createComponentImplementation(RowApi, ({ props, buildChild }) => (
  <HStack
    gap={GAP[props.gap ?? 'sm']}
    hAlign={props.justify ?? 'start'}
    vAlign={props.align ?? 'center'}
    wrap={props.wrap ? 'wrap' : 'nowrap'}
  >
    {renderChildren(props.children, buildChild)}
  </HStack>
))

export const CardApi = {
  name: 'Card',
  schema: z
    .object({
      child: singleChild,
      variant: z.enum(['default', 'muted']).describe("'muted' for de-emphasised content.").optional(),
    })
    .strict(),
}
export const AstryxCard = createComponentImplementation(CardApi, ({ props, buildChild }) => (
  <Card variant={props.variant ?? 'default'}>{props.child ? buildChild(props.child) : null}</Card>
))

export const DividerApi = {
  name: 'Divider',
  schema: z.object({ label: dynString('Optional text centered on the line.').optional() }).strict(),
}
export const AstryxDivider = createComponentImplementation(DividerApi, ({ props }) => (
  <Divider label={props.label} />
))

// ---- content

export const HeadingApi = {
  name: 'Heading',
  schema: z
    .object({
      text: dynString('Heading text.'),
      level: z.number().int().min(1).max(6).describe('1 = page title, 2 = section, 3 = subsection.').optional(),
    })
    .strict(),
}
export const AstryxHeading = createComponentImplementation(HeadingApi, ({ props }) => {
  const level = (props.level ?? 2) as 1 | 2 | 3 | 4 | 5 | 6
  return <Heading level={level}>{props.text ?? ''}</Heading>
})

export const TextApi = {
  name: 'Text',
  schema: z
    .object({
      text: dynString('Plain text to show.'),
      type: z
        .enum(['body', 'large', 'label', 'supporting', 'code'])
        .describe("'supporting' for secondary/helper text, 'label' for short field-like labels.")
        .optional(),
    })
    .strict(),
}
export const AstryxText = createComponentImplementation(TextApi, ({ props }) => (
  <Text type={props.type ?? 'body'} display="block">
    {props.text ?? ''}
  </Text>
))

export const BadgeApi = {
  name: 'Badge',
  schema: z
    .object({
      label: dynString('Short status or count.'),
      variant: z.enum(['neutral', 'info', 'success', 'warning', 'error']).optional(),
    })
    .strict(),
}
export const AstryxBadge = createComponentImplementation(BadgeApi, ({ props }) => (
  <Badge label={props.label ?? ''} variant={props.variant ?? 'neutral'} />
))

export const BannerApi = {
  name: 'Banner',
  schema: z
    .object({
      status: z.enum(['info', 'success', 'warning', 'error']),
      title: dynString('One-line message.'),
      description: dynString('Optional detail under the title.').optional(),
    })
    .strict(),
}
export const AstryxBanner = createComponentImplementation(BannerApi, ({ props }) => (
  <Banner status={props.status} title={props.title ?? ''} description={props.description} />
))

// ---- input

export const ButtonApi = {
  name: 'Button',
  schema: z
    .object({
      label: dynString('Button text.'),
      variant: z
        .enum(['primary', 'secondary', 'ghost', 'destructive'])
        .describe("Use 'primary' for the one main action on the surface.")
        .optional(),
      action,
      isDisabled: dynBool('Disable the button.').optional(),
      '@checks': checks,
    })
    .strict(),
}
export const AstryxButton = createComponentImplementation(ButtonApi, ({ props, accessibilityRef }) => (
  <Button
    ref={accessibilityRef}
    label={props.label ?? ''}
    variant={props.variant ?? 'secondary'}
    isDisabled={props.isDisabled === true || props.isValid === false}
    clickAction={() => props.action?.()}
  />
))

export const TextFieldApi = {
  name: 'TextField',
  schema: z
    .object({
      label: dynString('Field label.'),
      value: dynString('Bind to a data path, e.g. {"@path": "/form/email"}, so the agent receives what was typed.'),
      placeholder: dynString('Hint shown while empty.').optional(),
      description: dynString('Helper text under the label.').optional(),
      inputType: z.enum(['text', 'email', 'password', 'tel', 'url']).optional(),
      isRequired: z.boolean().optional(),
      '@checks': checks,
    })
    .strict(),
}
export const AstryxTextField = createComponentImplementation(
  TextFieldApi,
  ({ props, accessibilityRef }) => {
    // Show a failing check only after the user has typed, not on an empty form.
    const [touched, setTouched] = useState(false)
    const firstError = touched ? props.validationErrors?.[0] : undefined
    return (
      <TextInput
        ref={accessibilityRef}
        label={props.label ?? ''}
        value={props.value ?? ''}
        onChange={(v) => {
          setTouched(true)
          props.setValue(v)
        }}
        placeholder={props.placeholder}
        description={props.description}
        type={props.inputType ?? 'text'}
        isRequired={props.isRequired}
        status={firstError ? { type: 'error', message: firstError } : undefined}
      />
    )
  },
)

export const SelectApi = {
  name: 'Select',
  schema: z
    .object({
      label: dynString('Field label.'),
      value: dynString('Bind to a data path, e.g. {"@path": "/form/plan"}; holds the chosen option value.'),
      options: z
        .array(
          z
            .object({
              label: z.string().describe('Text shown for this option.'),
              value: z.string().describe('Stable value stored when chosen.'),
            })
            .strict(),
        )
        .min(1)
        .describe('Options to choose from, in display order.'),
      placeholder: dynString('Shown while nothing is chosen.').optional(),
      description: dynString('Helper text under the label.').optional(),
      isRequired: z.boolean().optional(),
      '@checks': checks,
    })
    .strict(),
}
export const AstryxSelect = createComponentImplementation(SelectApi, ({ props, accessibilityRef }) => {
  const firstError = props.validationErrors?.[0]
  return (
    <Selector
      ref={accessibilityRef}
      label={props.label ?? ''}
      options={props.options ?? []}
      value={props.value || undefined}
      onChange={(v) => props.setValue(v ?? '')}
      placeholder={props.placeholder}
      description={props.description}
      isRequired={props.isRequired}
      status={firstError ? { type: 'error', message: firstError } : undefined}
    />
  )
})

export const CheckboxApi = {
  name: 'Checkbox',
  schema: z
    .object({
      label: dynString('Text next to the box.'),
      value: dynBool('Bind to a data path, e.g. {"@path": "/form/agree"}; true when checked.'),
      description: dynString('Helper text under the label.').optional(),
      isRequired: z.boolean().optional(),
      '@checks': checks,
    })
    .strict(),
}
export const AstryxCheckbox = createComponentImplementation(CheckboxApi, ({ props, accessibilityRef }) => {
  const firstError = props.validationErrors?.[0]
  return (
    <CheckboxInput
      ref={accessibilityRef}
      label={props.label ?? ''}
      value={props.value === true}
      onChange={(checked) => props.setValue(checked)}
      description={props.description}
      isRequired={props.isRequired}
      status={firstError ? { type: 'error', message: firstError } : undefined}
    />
  )
})

// ---- catalog

const INSTRUCTIONS = `Astryx catalog. Build every surface from these components only.
- The root is usually a Card whose child is a Column.
- One primary Button per surface; other buttons are secondary or ghost.
- Bind every TextField, Select and Checkbox value to a data path and pass the same paths in the submitting Button's action context.
- Use Select to pick one value from a list; use Checkbox for a single yes/no such as consent.
- Use Banner for a message about the whole surface, Badge for a short status next to an item.
- Do not invent props: spacing uses the named gap steps, colors come from variants.`

export const astryxCatalog = new Catalog(
  ASTRYX_CATALOG_ID,
  '1.0',
  [
    AstryxColumn,
    AstryxRow,
    AstryxCard,
    AstryxDivider,
    AstryxHeading,
    AstryxText,
    AstryxBadge,
    AstryxBanner,
    AstryxButton,
    AstryxTextField,
    AstryxSelect,
    AstryxCheckbox,
  ],
  // Reuse A2UI's standard functions (required, email, formatString, ...) for checks and text.
  BASIC_FUNCTIONS,
  { title: 'Astryx catalog for A2UI', description: 'Astryx design-system components exposed to agents.' },
  INSTRUCTIONS,
)
