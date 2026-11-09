# Smartphone Solutions

## Skill Management

Skills shared across projects are installed via symlink into each project's
`.claude/skills/`, not globally. This ensures:
- Reliable invocation via `Skill(...)` by name
- No namespace collisions between projects
- Manual `SKILL.md` reference always works
