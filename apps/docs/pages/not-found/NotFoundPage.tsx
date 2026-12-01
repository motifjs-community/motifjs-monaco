import { Rich } from '../../shared/Rich';

export default function NotFoundPage() {
  return (
    <p class="lead">
      <Rich text="There is no page at this address. [Back to the overview](/)" />
    </p>
  );
}
