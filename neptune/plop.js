const path = require('path');

module.exports = function (plop) {
  plop.setGenerator('module', {
    description: 'Generate a new module with CRUD structure and schema',
    prompts: [
      { type: 'input', name: 'name', message: 'Module name (ex: user)' },
      { type: 'input', name: 'version', message: 'Version folder (ex: v1)', default: 'v1' },
      { type: 'input', name: 'columns', message: 'Columns (ex: id,name,email,password,status)', default: '' },
    ],
    actions: (data) => {
      const modulePath = path.resolve(process.cwd(), 'src/modules', data.version, data.name);
      const columns = data.columns.split(',').map(c => c.trim()).filter(Boolean);
      data.columnsArray = columns;

      const tableName = data.name.toLowerCase() + 's'; // misal user -> users
      data.tableName = tableName;

      return [
        // Module files
        {
          type: 'add',
          path: `${modulePath}/controllers/{{name}}.controller.ts`,
          templateFile: path.resolve(__dirname, 'templates/controller.hbs'),
        },
        {
          type: 'add',
          path: `${modulePath}/usecases/{{name}}.usecase.ts`,
          templateFile: path.resolve(__dirname, 'templates/usecase.hbs'),
        },
        {
          type: 'add',
          path: `${modulePath}/repositories/{{name}}.repository.ts`,
          templateFile: path.resolve(__dirname, 'templates/repository.hbs'),
        },
        {
          type: 'add',
          path: `${modulePath}/routes/{{name}}.route.ts`,
          templateFile: path.resolve(__dirname, 'templates/route.hbs'),
        },
        {
          type: 'add',
          path: `${modulePath}/domains/{{name}}.domain.ts`,
          templateFile: path.resolve(__dirname, 'templates/domain.hbs'),
        },
        {
          type: 'add',
          path: `${modulePath}/domains/{{name}}.types.ts`,
          templateFile: path.resolve(__dirname, 'templates/types.hbs'),
        },
        // Schema file di src/core/db/schema/
        {
          type: 'add',
          path: path.resolve(process.cwd(), 'src/core/db/schema/{{name}}.schema.ts'),
          templateFile: path.resolve(__dirname, 'templates/schema.hbs'),
        },
      ];
    },
  });
};

// npx plop --plopfile neptune/plop.js
