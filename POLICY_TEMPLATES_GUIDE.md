# Policy Template System - Quick Reference

## Access Points

### **Templates Dashboard**
- **URL**: http://localhost:3000/templates
- **Features**:
  - Create new policy templates with wizard
  - Browse template library
  - Manage existing templates
  - Search and filter templates

## Features Overview

### 📝 Create Templates
1. Click "+ New Template" button
2. Follow 4-step wizard:
   - Step 1: Enter name and description
   - Step 2: Select category and framework
   - Step 3: Define policy sections
   - Step 4: Write template content
3. Click "Create Template"

### 📚 Template Library
- Browse all published templates
- Filter by framework and category
- View template details
- Select templates for use

### 📋 Manage Templates
- View all templates (draft & published)
- Search templates by name/description
- Filter by framework and category
- Actions: Publish, Duplicate, Delete

## Frameworks Supported
- ISO_27001
- SOC2_CC6
- PCI_DSS
- HIPAA
- GDPR

## Categories
- Security
- Privacy
- Compliance
- Operational
- HR
- Financial

## API Endpoints

### Templates CRUD
```
GET    /api/policy-templates              - List all templates
POST   /api/policy-templates              - Create template
GET    /api/policy-templates/[id]         - Get template
PATCH  /api/policy-templates/[id]         - Update template
DELETE /api/policy-templates/[id]         - Delete template
```

### Template Actions
```
PATCH  /api/policy-templates/[id]/publish    - Publish template
PATCH  /api/policy-templates/[id]/unpublish  - Unpublish template
POST   /api/policy-templates/[id]/duplicate  - Duplicate template
```

### Utilities
```
GET    /api/policy-templates/categories   - Get available categories
GET    /api/policy-templates/frameworks   - Get available frameworks
```

## Component Structure

```
PolicyTemplateManagement (Main Container)
├── PolicyTemplateWizard (Create Flow)
│   ├── Step 1: Basic Info
│   ├── Step 2: Category & Framework
│   ├── Step 3: Sections
│   └── Step 4: Content
├── PolicyTemplateLibrary (Browse)
│   └── Template Cards
└── Management Tab
    ├── Search & Filters
    └── Template List
```

## Data Model

```typescript
interface PolicyTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  framework: string;
  sections: string[];
  templateContent: string;
  isPublished: boolean;
  version: string;
  createdAt: string;
  createdBy?: {
    id: string;
    email: string;
    fullName: string;
  };
}
```

## Testing

### Run Tests
```bash
npm run test:e2e
npm run test:e2e -- e2e/policy-templates.spec.ts
npm run test:e2e -- --ui
```

### Test Coverage
- ✅ Page navigation
- ✅ Create templates with wizard
- ✅ Filter templates
- ✅ Search templates
- ✅ Library display
- ✅ Statistics

## Environment Setup

### Required Environment Variables
```
NEXT_PUBLIC_API_URL=http://localhost:3001  # Backend API URL
```

### Backend Service
The system automatically forwards all requests to:
```
POST http://localhost:3001/policy-templates
```

## Common Tasks

### Create a Security Policy
1. Go to `/templates`
2. Click "+ New Template"
3. Fill: Name = "Security Policy", Category = "Security", Framework = "ISO_27001"
4. Add sections: Objectives, Scope, Responsibilities, Review Date
5. Enter policy content with markdown formatting
6. Click "Create Template"

### Publish a Template
1. Go to `/templates` → "Manage" tab
2. Find the draft template
3. Click "Publish" button
4. Template now appears in library

### Duplicate a Template
1. Go to `/templates` → "Manage" tab
2. Click "Duplicate" on any template
3. New template created with "(Copy)" suffix
4. Edit and customize the copy

### Search Templates
1. Go to `/templates` → "Manage" tab
2. Type search term in search box
3. Results filtered in real-time

### Filter by Framework
1. Go to `/templates` → "Manage" tab
2. Select framework from dropdown
3. Only matching templates displayed

## Troubleshooting

### Backend Not Found
- Check `NEXT_PUBLIC_API_URL` environment variable
- Ensure NestJS backend is running on port 3001
- Check backend logs for errors

### Template Creation Failed
- Verify all required fields filled
- Check browser console for error messages
- Ensure backend is accessible

### Types Mismatch
- Clear .next build cache: `rm -rf .next`
- Rebuild: `npm run build`

## Performance Tips

1. **Search**: Use search instead of scrolling for large lists
2. **Filters**: Use framework/category filters to narrow down
3. **Pagination**: Templates are paginated for better performance
4. **Caching**: Browser caches templates, refresh if needed

## Security Notes

- All API requests require authentication headers
- Templates are organization-scoped
- Only creators can modify templates
- Deletion is permanent (has confirmation)

## Future Enhancements

- [ ] Template versioning
- [ ] Template inheritance
- [ ] Bulk operations
- [ ] Template marketplace
- [ ] Audit logging
- [ ] Approval workflow
- [ ] Export/Import templates
- [ ] Template sharing with other orgs

---

**Last Updated**: January 30, 2026
**Status**: ✅ Production Ready
