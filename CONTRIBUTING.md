# Contributing to ScribeAI

Thank you for your interest in contributing to ScribeAI! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community

## Development Setup

1. Fork the repository
2. Clone your fork
3. Follow the [SETUP.md](./SETUP.md) guide
4. Create a new branch for your feature

```bash
git checkout -b feature/your-feature-name
```

## Coding Standards

### TypeScript

- Use strict TypeScript (no `any` types)
- Document complex functions with JSDoc
- Use meaningful variable names

### React

- Use functional components with hooks
- Keep components small and focused
- Use proper prop typing with TypeScript

### Style

- Run Prettier before committing: `npm run format`
- Follow the existing code style
- Use Tailwind CSS for styling

## Commit Messages

Use conventional commit format:

```
type(scope): description

[optional body]
[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:

```
feat(recording): add support for screen sharing
fix(auth): resolve token expiration bug
docs(readme): update setup instructions
```

## Pull Request Process

1. Update documentation if needed
2. Add/update tests for new features
3. Ensure all tests pass
4. Run linting and formatting
5. Update the README.md if needed
6. Submit PR with clear description

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated
- [ ] All tests pass

## Testing

```bash
# Run linting
npm run lint

# Format code
npm run format

# Type checking
npx tsc --noEmit
```

## Areas for Contribution

### Features

- Speaker diarization
- Multiple language support
- Real-time collaboration
- Mobile app support
- Integration with calendar apps

### Improvements

- Test coverage
- Error handling
- Performance optimization
- Accessibility (WCAG 2.1)
- Internationalization (i18n)

### Documentation

- API documentation
- Deployment guides
- Tutorial videos
- Architecture deep-dives

### Bug Fixes

- Check open issues
- Reproduce the bug
- Write a test case
- Implement the fix

## Questions?

Feel free to open an issue for:

- Bug reports
- Feature requests
- Documentation improvements
- General questions

---

Thank you for contributing to ScribeAI! 🎉
