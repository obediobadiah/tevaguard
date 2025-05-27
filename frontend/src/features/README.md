# Feature-Based Structure

The TevaGuard project is organized using a feature-based folder structure that groups related components, hooks, utilities, and other files based on the features they support rather than their technical role.

## Advantages

- **Better Discoverability**: Related code is kept together, making it easier to find and work with components that serve a specific feature.
- **Improved Maintainability**: Changes to a feature are typically contained within its folder, reducing the impact on other parts of the application.
- **Clearer Boundaries**: Feature folders create clear boundaries between different parts of the application.
- **Easier Onboarding**: New developers can more easily understand how the application is organized.

## Feature Directory Structure

Each feature folder can contain:

- React components specific to the feature
- Feature-specific hooks
- API integration code for the feature
- Types, utilities, and constants specific to the feature
- Tests related to the feature

## Current Features

- **auth**: Authentication-related components including LandingPage and NotFound
- **dashboard**: Dashboard components and related functionality
- **map**: Interactive map components and related functionality
- **alerts**: Alert monitoring and management
- **reports**: Report submission and management
- **education**: Educational content and resources 