#!/bin/bash
# Use this instead of `bundle install` or `bundle update` directly.
# It ensures all four platforms stay in Gemfile.lock after bundler regenerates it.
set -e
bundle "$@"
bundle lock --add-platform x86_64-linux arm64-darwin x86_64-darwin aarch64-linux-gnu
echo "✓ Platforms restored in Gemfile.lock"
