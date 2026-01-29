#!/bin/bash

# Script to copy all files used by the /demo page
# Source: /Users/malcolm/NewDocs/AniMate/apps/web/src
# Destination: /Users/malcolm/NewDocs/Remotion/demoPageClone

SOURCE_DIR="/Users/malcolm/NewDocs/AniMate/apps/web/src"
DEST_DIR="/Users/malcolm/NewDocs/Remotion/demoPageClone"

# Create destination directory structure
mkdir -p "$DEST_DIR/app/demo"
mkdir -p "$DEST_DIR/app/api/chat"
mkdir -p "$DEST_DIR/components/demo"
mkdir -p "$DEST_DIR/components/editor"
mkdir -p "$DEST_DIR/components"
mkdir -p "$DEST_DIR/lib"

echo "Copying demo page files..."

# 1. Demo page route
cp "$SOURCE_DIR/app/demo/page.tsx" "$DEST_DIR/app/demo/page.tsx"
echo "✓ Copied app/demo/page.tsx"

# 2. Demo components
cp "$SOURCE_DIR/components/demo/DemoEditorShell.tsx" "$DEST_DIR/components/demo/DemoEditorShell.tsx"
cp "$SOURCE_DIR/components/demo/DemoTopBar.tsx" "$DEST_DIR/components/demo/DemoTopBar.tsx"
cp "$SOURCE_DIR/components/demo/DemoVideoPanel.tsx" "$DEST_DIR/components/demo/DemoVideoPanel.tsx"
cp "$SOURCE_DIR/components/demo/DemoTimelinePanel.tsx" "$DEST_DIR/components/demo/DemoTimelinePanel.tsx"
echo "✓ Copied all demo components"

# 3. Editor components (used by demo)
cp "$SOURCE_DIR/components/editor/AiChatPanel.tsx" "$DEST_DIR/components/editor/AiChatPanel.tsx"
cp "$SOURCE_DIR/components/editor/MarkdownMessage.tsx" "$DEST_DIR/components/editor/MarkdownMessage.tsx"
cp "$SOURCE_DIR/components/editor/VideoCanvas.tsx" "$DEST_DIR/components/editor/VideoCanvas.tsx"
echo "✓ Copied editor components"

# 4. Shared components
cp "$SOURCE_DIR/components/Button.tsx" "$DEST_DIR/components/Button.tsx"
cp "$SOURCE_DIR/components/Textarea.tsx" "$DEST_DIR/components/Textarea.tsx"
cp "$SOURCE_DIR/components/ProfileButton.tsx" "$DEST_DIR/components/ProfileButton.tsx"
echo "✓ Copied shared components"

# 5. Utils
cp "$SOURCE_DIR/lib/utils.ts" "$DEST_DIR/lib/utils.ts"
echo "✓ Copied utils"

# 6. API route (for chat functionality)
cp "$SOURCE_DIR/app/api/chat/route.ts" "$DEST_DIR/app/api/chat/route.ts"
echo "✓ Copied API route"

# 7. Global CSS (contains color variables and font definitions)
cp "$SOURCE_DIR/app/globals.css" "$DEST_DIR/app/globals.css"
echo "✓ Copied globals.css"

# 8. Layout file (for font setup - may need modification)
cp "$SOURCE_DIR/app/layout.tsx" "$DEST_DIR/app/layout.tsx"
echo "✓ Copied layout.tsx"

echo ""
echo "✅ All files copied successfully!"
echo ""
echo "Files copied to: $DEST_DIR"
