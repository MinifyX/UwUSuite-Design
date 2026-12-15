// Components
export { Button, IconButton, Spinner, BUTTON_SIZES, BUTTON_VARIANTS } from "./components/Button.js";
export type { ButtonProps, ButtonSize, ButtonVariant, IconButtonProps } from "./components/Button.js";
export { Field, TextInput, TextArea, Select, CONTROL_CLASS } from "./components/Field.js";
export type { FieldProps } from "./components/Field.js";
export { charClasses, PasswordInput, SecretField, SecretText } from "./components/Secret.js";
export type { PasswordInputProps, SecretFieldProps } from "./components/Secret.js";
export { Fingerprint, hexBytes, randomart } from "./components/Fingerprint.js";
export type { FingerprintProps, FingerprintState } from "./components/Fingerprint.js";
export { Switch, Toggle } from "./components/Switch.js";
export type { SwitchProps, ToggleProps } from "./components/Switch.js";
export { AccentPicker } from "./components/AccentPicker.js";
export { Skeleton } from "./components/Skeleton.js";
export type { SkeletonProps } from "./components/Skeleton.js";
export { leave, sharedName, useDelayedVisible, useScrolled, useWindowActive, viewTransition } from "./lib/states.js";
export type { AccentPickerProps } from "./components/AccentPicker.js";
export { Segmented } from "./components/Segmented.js";
export type { SegmentedOption, SegmentedProps } from "./components/Segmented.js";
export { PresetBar } from "./components/PresetBar.js";
export type { Preset, PresetBarProps, PresetState } from "./components/PresetBar.js";
export { Tabs, TabPanel, useTabsId } from "./components/Tabs.js";
export type { Tab, TabsProps, TabPanelProps } from "./components/Tabs.js";
export { Section } from "./components/Section.js";
export type { SectionProps } from "./components/Section.js";
export { Pill, Badge, Tag } from "./components/Pill.js";
export type { PillProps, TagTone } from "./components/Pill.js";
export { Dialog } from "./components/Dialog.js";
export type { DialogProps } from "./components/Dialog.js";
export { topModal } from "./lib/modal.js";
export { Menu } from "./components/Menu.js";
export type { MenuEntry, MenuHeading, MenuItem, MenuNote, MenuProps } from "./components/Menu.js";
export { CommandPalette, filterCommands } from "./components/CommandPalette.js";
export type { CommandGroup, CommandItem, CommandPaletteProps } from "./components/CommandPalette.js";
export { Toaster, createToasts } from "./components/Toaster.js";
export type { Toast, ToastStore, ToastTone } from "./components/Toaster.js";
export { Tooltip } from "./components/Tooltip.js";
export type { TooltipProps } from "./components/Tooltip.js";
export { EmptyState } from "./components/EmptyState.js";
export type { EmptyStateProps } from "./components/EmptyState.js";
export { Card, SettingRow, StatTile, Hint } from "./components/Card.js";
export type { CardProps, HintTone, SettingRowProps, StatTileProps, StatTone } from "./components/Card.js";
export {
  formatAmount,
  formatDay,
  ReceiptCard,
  ReceiptDeleteDialog,
  ReceiptMonthHeader,
  ReceiptPurgeBadge,
  ReceiptRow,
  RECEIPT_LABELS_DE,
} from "./components/Receipt.js";
export type {
  ReceiptCardProps,
  ReceiptData,
  ReceiptDeleteDialogProps,
  ReceiptKind,
  ReceiptLabels,
  ReceiptMonthHeaderProps,
  ReceiptPurgeBadgeProps,
  ReceiptRowProps,
} from "./components/Receipt.js";
export { ProgressBar } from "./components/ProgressBar.js";
export { CountUp } from "./components/CountUp.js";
export type { CountUpProps } from "./components/CountUp.js";
export { NavIndicator } from "./components/NavIndicator.js";
export type { NavIndicatorProps } from "./components/NavIndicator.js";
export type { ProgressBarProps } from "./components/ProgressBar.js";
export { UploadButton } from "./components/UploadButton.js";
export type { UploadButtonProps, UploadStatus } from "./components/UploadButton.js";
export { ResizeHandle, keyedWidth } from "./components/ResizeHandle.js";
export type { ResizeHandleProps } from "./components/ResizeHandle.js";
export { StatusDot, StatusLine, StatusPill } from "./components/Status.js";
export type { StatusState } from "./components/Status.js";
export { Avatar, AvatarBlob, AVATAR_COLORS, avatarColor, initials } from "./components/Avatar.js";
export type { AvatarColor, AvatarProps } from "./components/Avatar.js";
export { Wordmark } from "./components/Wordmark.js";
export type { WordmarkProps } from "./components/Wordmark.js";
export { TitleBar, TitleBarAction, detectPlatform } from "./components/TitleBar.js";
export type { Platform, TitleBarProps, WindowControls } from "./components/TitleBar.js";

// Mobile: iPhone, iPad, Android (docs/mobile.md)
export * from "./mobile/index.js";

// Icons
export { Icon, ICON_SIZES } from "./icons/Icon.js";
export type { IconProps, IconSize } from "./icons/Icon.js";
export { ICONS } from "./icons/vocabulary.js";
export type { IconMeaning } from "./icons/vocabulary.js";
export { CHANNEL_ICON_KEYS, CHANNEL_ICONS, channelIcon } from "./icons/channels.js";
export type { ChannelIconKey } from "./icons/channels.js";
export { Android, DevicesSync, HandMirror, NyuFaceIcon, Paw, SUITE_ICON_NODES, Tunnel } from "./icons/suite.js";
export type { SuiteIconName } from "./icons/suite.js";

// Nyu
export {
  loadNyuPoses,
  Nyu,
  NyuBusy,
  NyuScene,
  NYU_APP_POSES,
  NYU_POSES,
  NYU_SCENES,
  scenePose,
  setNyuPoses,
} from "./nyu/Nyu.js";
export type {
  NyuBusyProps,
  NyuMissing,
  NyuPose,
  NyuPoseOptions,
  NyuPoseSource,
  NyuProps,
  NyuSceneName,
  NyuSceneProps,
} from "./nyu/Nyu.js";

// Motion (docs/motion.md)
export { motionAllowed, revealFrom, tokenMs } from "./lib/motion.js";
export type { RevealOrigin } from "./lib/motion.js";
export {
  edgeByHalf,
  endDrag,
  startDrag,
  startPointerDrag,
  useActiveDrag,
  useDragAutoScroll,
  useDropTarget,
  useFlip,
} from "./lib/dragDrop.js";
export type {
  DragCard,
  DragOptions,
  DropEdge,
  DropState,
  DropTargetOptions,
  PointerDragOptions,
} from "./lib/dragDrop.js";

// Settings
export {
  ACCENT_LABELS,
  ACCENTS,
  applyAppearance,
  bootFile,
  bootScript,
  resolveAppearance,
  useAppearance,
  QUERIES,
} from "./lib/appearance.js";
export type {
  Accent,
  Appearance,
  ContrastSetting,
  MotionSetting,
  ResolvedAppearance,
  ThemeSetting,
} from "./lib/appearance.js";
export {
  applyUiFont,
  FONT_CHOICES,
  FONT_NAMES,
  FONT_STACKS,
  FONT_TRACKING,
  isFontChoice,
  MONO_STACK,
  SYSTEM_STACK,
} from "./lib/fonts.js";
export type { FontChoice } from "./lib/fonts.js";
export {
  applyType,
  currentTypePlatform,
  detectTypePlatform,
  FONT_X_HEIGHT,
  isTextSizeChoice,
  MAX_TYPE_SCALE,
  measureEngineTextZoom,
  measureSystemBody,
  MIN_TYPE_SCALE,
  opticalFactor,
  readSystemType,
  resolveType,
  ROLE_POINTS,
  roleSize,
  SYSTEM_BODY_DEFAULT,
  SYSTEM_X_HEIGHT,
  systemTextScale,
  TEXT_POINTS,
  TEXT_SIZE_CHOICES,
  TEXT_SIZE_FACTORS,
  TEXT_SIZE_LABELS,
  TEXT_TOKENS,
  tokenSize,
  TYPE_PLATFORMS,
  TYPE_ROLES,
  useTypeScale,
} from "./lib/type.js";
export type {
  ResolvedType,
  TextSizeChoice,
  TextToken,
  TypePlatform,
  TypePlatformSignals,
  TypeRole,
  TypeSettings,
  UseTypeScaleOptions,
} from "./lib/type.js";
export { LABELS_DE, LABELS_EN, UwuLabels, useLabels } from "./lib/labels.js";
export type { Labels } from "./lib/labels.js";
export { macShortcut, matchesAccelerator, shortcutText, withShortcut } from "./lib/shortcuts.js";
export type { KeyChord } from "./lib/shortcuts.js";
export { keepKaomojiTogether } from "./lib/text.js";
export { cx } from "./lib/cx.js";
