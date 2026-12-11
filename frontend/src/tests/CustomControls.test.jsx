import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';

describe('CustomSelect', () => {
  it('opens a custom listbox popup and selects an option', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const [val, setVal] = useState('');
      return (
        <CustomSelect
          id="category"
          label="Category"
          value={val}
          onChange={setVal}
          placeholder="All Categories"
          options={[
            { value: '', label: 'All Categories' },
            { value: 'Concert', label: 'Concert' },
            { value: 'Workshop', label: 'Workshop' },
          ]}
        />
      );
    }

    render(<Wrapper />);
    const trigger = screen.getByRole('button', { name: /category/i });
    expect(trigger).toHaveTextContent('All Categories');

    await user.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Concert' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent('Concert');
  });
});

describe('CustomDateInput', () => {
  it('auto-formats typed DD/MM/YYYY input and selects a date from the custom calendar popup', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const [date, setDate] = useState('');
      return (
        <CustomDateInput
          id="startDate"
          label="From Date"
          value={date}
          onChange={setDate}
        />
      );
    }

    render(<Wrapper />);
    const input = screen.getByLabelText(/from date/i);

    await user.type(input, '20122026');
    expect(input).toHaveValue('20/12/2026');

    await user.click(screen.getByRole('button', { name: /open calendar/i }));
    expect(screen.getByRole('dialog', { name: /choose date/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /25/ }));
    expect(input).toHaveValue('25/12/2026');
    expect(screen.queryByRole('dialog', { name: /choose date/i })).not.toBeInTheDocument();
  });

  it('allows selecting 12-hour time across Hour, Min, and AM/PM columns', async () => {
    const user = userEvent.setup();
    function TimeWrapper() {
      const [date, setDate] = useState('25/12/2026 06:00 PM');
      return (
        <CustomDateInput
          id="eventDateTime"
          label="Date & Time"
          includeTime
          value={date}
          onChange={setDate}
        />
      );
    }

    render(<TimeWrapper />);
    const input = screen.getByLabelText(/date & time/i);

    await user.click(screen.getByRole('button', { name: /open calendar/i }));
    await user.click(screen.getByRole('button', { name: /select time/i }));
    await user.click(screen.getByRole('button', { name: 'Hour 07' }));
    await user.click(screen.getByRole('button', { name: 'Minute 30' }));
    await user.click(screen.getByRole('button', { name: 'Period AM' }));

    expect(input).toHaveValue('25/12/2026 07:30 AM');
  });
});
