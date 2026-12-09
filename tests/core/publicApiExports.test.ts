// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';

vi.mock('sheetgl', () => ({
  SheetGL: () => null,
}));
vi.mock('filemangl/style.css', () => ({}));
vi.mock('filemangl', () => ({
  DEFAULT_FILE_MANAGER_CONFIG: {},
  I18nProvider: ({ children }: { children: any }) => children,
  FileManGL: () => null,
}));

import * as UxiGL from '../../src/index';

describe('Public Library API Barrel Exports (src/index.ts)', () => {
  it('should export all brand components', () => {
    expect(typeof UxiGL.UXILogo).toBe('function');
    expect(typeof UxiGL.GithubIcon).toBe('function');
  });

  it('should export all primitive components', () => {
    const primitives = [
      'Button',
      'Input',
      'Textarea',
      'Select',
      'Checkbox',
      'Switch',
      'Slider',
      'Badge',
      'Chip',
      'Avatar',
      'AvatarGroup',
      'Alert',
      'Progress',
      'Skeleton',
      'Tooltip',
      'GoogleIcon',
      'CurrencyInput',
      'DateTimePickerInput',
      'MultiSelectTagInput',
      'FileUploadDropzone',
    ] as const;

    primitives.forEach((name) => {
      expect(typeof (UxiGL as Record<string, unknown>)[name]).toBe('function');
    });
  });

  it('should export all composite components and showcase views', () => {
    const composites = [
      'Card',
      'Modal',
      'Drawer',
      'Tabs',
      'Accordion',
      'SegmentedControl',
      'StatCard',
      'Stepper',
      'Timeline',
      'Pagination',
      'CommandPalette',
      'DataTable',
      'Sidebar',
      'TopHeader',
      'WebGLAuroraCanvas',
      'SheetGLGridAdapter',
      'FileManGLExplorerAdapter',
      'SidebarShowcaseView',
      'PageTemplatesShowcaseView',
    ] as const;

    composites.forEach((name) => {
      expect(typeof (UxiGL as Record<string, unknown>)[name]).toBe('function');
    });
  });

  it('should export providers, hooks, core services, and design tokens', () => {
    expect(typeof UxiGL.ThemeProvider).toBe('function');
    expect(typeof UxiGL.useTheme).toBe('function');
    expect(typeof UxiGL.ToastProvider).toBe('function');
    expect(typeof UxiGL.useToast).toBe('function');
    expect(typeof UxiGL.useKeyboardShortcut).toBe('function');
    expect(typeof UxiGL.useCopyToClipboard).toBe('function');

    expect(UxiGL.RouteService).toBeDefined();
    expect(UxiGL.CodeGeneratorService).toBeDefined();
    expect(typeof UxiGL.CssVariableThemeEngine).toBe('function');
    expect(typeof UxiGL.buildInheritedSheetGLTheme).toBe('function');
    expect(typeof UxiGL.generateThemeCssExport).toBe('function');
    expect(UxiGL.defaultThemeStorageAdapter).toBeDefined();
    expect(UxiGL.DEFAULT_THEME_PREFERENCES).toBeDefined();
    expect(UxiGL.SEED_PALETTES).toBeDefined();
  });
});
