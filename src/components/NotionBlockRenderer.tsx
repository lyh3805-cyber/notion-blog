import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';

type RichText = { plain_text: string; href?: string | null; annotations?: { bold?: boolean; italic?: boolean; code?: boolean; strikethrough?: boolean } }[];

function richTextToJsx(richText: RichText) {
  return richText.map((t, i) => {
    let node: React.ReactNode = t.plain_text;
    if (t.annotations?.code) node = <code key={i} className="rounded bg-gray-100 px-1 py-0.5 font-mono text-sm text-pink-600">{node}</code>;
    if (t.annotations?.bold) node = <strong key={i}>{node}</strong>;
    if (t.annotations?.italic) node = <em key={i}>{node}</em>;
    if (t.annotations?.strikethrough) node = <s key={i}>{node}</s>;
    if (t.href) node = <a key={i} href={t.href} className="text-blue-600 underline hover:text-blue-800" target="_blank" rel="noopener noreferrer">{node}</a>;
    return <span key={i}>{node}</span>;
  });
}

interface Props {
  blocks: BlockObjectResponse[];
}

export default function NotionBlockRenderer({ blocks }: Props) {
  const elements: React.ReactNode[] = [];
  let numberedCount = 0;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];

    if (block.type !== 'numbered_list_item') numberedCount = 0;

    switch (block.type) {
      case 'paragraph':
        elements.push(
          <p key={block.id} className="mb-4 leading-7 text-gray-700">
            {richTextToJsx(block.paragraph.rich_text as RichText)}
          </p>,
        );
        break;

      case 'heading_1':
        elements.push(
          <h1 key={block.id} className="mb-4 mt-8 text-3xl font-bold text-gray-900">
            {richTextToJsx(block.heading_1.rich_text as RichText)}
          </h1>,
        );
        break;

      case 'heading_2':
        elements.push(
          <h2 key={block.id} className="mb-3 mt-6 text-2xl font-bold text-gray-900">
            {richTextToJsx(block.heading_2.rich_text as RichText)}
          </h2>,
        );
        break;

      case 'heading_3':
        elements.push(
          <h3 key={block.id} className="mb-2 mt-5 text-xl font-semibold text-gray-900">
            {richTextToJsx(block.heading_3.rich_text as RichText)}
          </h3>,
        );
        break;

      case 'bulleted_list_item':
        elements.push(
          <li key={block.id} className="mb-1 ml-5 list-disc text-gray-700">
            {richTextToJsx(block.bulleted_list_item.rich_text as RichText)}
          </li>,
        );
        break;

      case 'numbered_list_item':
        numberedCount++;
        elements.push(
          <li key={block.id} className="mb-1 ml-5 list-decimal text-gray-700">
            {richTextToJsx(block.numbered_list_item.rich_text as RichText)}
          </li>,
        );
        break;

      case 'code':
        elements.push(
          <pre key={block.id} className="mb-4 overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm">
            <code className="text-green-400">
              {block.code.rich_text.map((t) => t.plain_text).join('')}
            </code>
          </pre>,
        );
        break;

      case 'quote':
        elements.push(
          <blockquote key={block.id} className="mb-4 border-l-4 border-blue-400 pl-4 text-gray-600 italic">
            {richTextToJsx(block.quote.rich_text as RichText)}
          </blockquote>,
        );
        break;

      case 'divider':
        elements.push(<hr key={block.id} className="my-6 border-gray-200" />);
        break;

      case 'image': {
        const url =
          block.image.type === 'external'
            ? block.image.external.url
            : block.image.type === 'file'
              ? block.image.file.url
              : '';
        const caption = block.image.caption?.map((t) => t.plain_text).join('') ?? '';
        elements.push(
          <figure key={block.id} className="mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={caption} className="rounded-lg w-full" />
            {caption && <figcaption className="mt-1 text-center text-sm text-gray-400">{caption}</figcaption>}
          </figure>,
        );
        break;
      }

      case 'callout':
        elements.push(
          <div key={block.id} className="mb-4 flex gap-3 rounded-lg bg-blue-50 p-4 text-gray-700">
            <span>{(block.callout as { icon?: { emoji?: string } }).icon?.emoji ?? 'ℹ️'}</span>
            <span>{richTextToJsx(block.callout.rich_text as RichText)}</span>
          </div>,
        );
        break;

      default:
        break;
    }
  }

  return <div>{elements}</div>;
}
