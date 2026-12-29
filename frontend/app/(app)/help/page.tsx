import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { getContent } from '@/data';
import { formatDate } from '@/lib/format';
import styles from './help.module.scss';

export const metadata: Metadata = { title: 'Help' };

export default async function HelpPage() {
  const [pages, help, announcements] = await Promise.all([
    getContent('pages'),
    getContent('help'),
    getContent('announcements'),
  ]);
  return (
    <>
      <PageHeader intro={pages.help} />
      <div className={styles.layout}>
        <Card title="Common questions">
          {help.faqs.map(({ question, answer }) => (
            <details key={question} className={styles.question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </Card>
        <Card title="Announcements">
          {announcements.map(({ id, title, body, publishedOn }) => (
            <article key={id} className={styles.announcement}>
              <h3>{title}</h3>
              <p>{body}</p>
              <time dateTime={publishedOn}>{formatDate(publishedOn)}</time>
            </article>
          ))}
        </Card>
      </div>
    </>
  );
}
