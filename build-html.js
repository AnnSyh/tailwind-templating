const fs = require('fs-extra');
const path = require('path');

// Функция для чтения и обработки partials
async function processHtmlWithPartials(htmlContent, partialsPath)
{
	// Ищем все вставки вида {{ partial-name }}
	const partialRegex = /{{([^}]+)}}/g;
	let match;
	let processedContent = htmlContent;

	while ((match = partialRegex.exec(htmlContent)) !== null)
	{
		const partialName = match[ 1 ].trim();
		const partialPath = path.join(partialsPath, `${ partialName }.html`);

		try
		{
			// Проверяем существует ли partial
			if (await fs.pathExists(partialPath))
			{
				const partialContent = await fs.readFile(partialPath, 'utf8');
				// Заменяем {{ partial-name }} на содержимое partial
				processedContent = processedContent.replace(`{{${ partialName }}}`, partialContent);
				console.log(`  ✅ Вставлен partial: ${ partialName }`);
			} else
			{
				console.log(`  ⚠️ Partial не найден: ${ partialName }`);
			}
		} catch (err)
		{
			console.error(`  ❌ Ошибка при чтении partial ${ partialName }:`, err);
		}
	}

	return processedContent;
}

// Основная функция сборки HTML
async function buildHtml()
{
	console.log('📄 Сборка HTML с partials...');

	const srcPath = './src';
	const distPath = './dist';
	const partialsPath = './src/partials';

	// Проверяем существование папки partials
	if (!await fs.pathExists(partialsPath))
	{
		console.log('  ⚠️ Папка partials не найдена, создаю...');
		await fs.ensureDir(partialsPath);

		// Создаем пример partial для демонстрации
		const examplePartial = `<div class="bg-gray-100 p-4 rounded-lg">
    <h3 class="text-lg font-bold">Пример partial</h3>
    <p>Это содержимое из файла partials/example.html</p>
</div>`;
		await fs.writeFile(path.join(partialsPath, 'example.html'), examplePartial);
		console.log('  📝 Создан пример partial: example.html');
	}

	// Читаем все HTML файлы из src
	try
	{
		const files = await fs.readdir(srcPath);
		const htmlFiles = files.filter(file => file.endsWith('.html'));

		for (const file of htmlFiles)
		{
			const filePath = path.join(srcPath, file);
			const content = await fs.readFile(filePath, 'utf8');

			// Обрабатываем partials
			const processedContent = await processHtmlWithPartials(content, partialsPath);

			// Сохраняем результат
			await fs.writeFile(path.join(distPath, file), processedContent);
			console.log(`  ✅ Обработан: ${ file }`);
		}

		console.log('✅ Сборка HTML завершена!');
	} catch (err)
	{
		console.error('❌ Ошибка при сборке HTML:', err);
	}
}

// Запускаем если файл вызван напрямую
if (require.main === module)
{
	buildHtml();
}

module.exports = { buildHtml, processHtmlWithPartials };
