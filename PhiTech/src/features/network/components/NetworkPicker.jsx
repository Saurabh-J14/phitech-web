import Select from '@/components/ui/Select';
import { useDts, useFeeders, useSubstations } from '../hooks/useNetwork';

const toOptions = (list) => (list ?? []).map((v) => ({ value: v, label: v }));

export default function NetworkPicker({ value, onChange, withDt = false }) {
  const substations = useSubstations();
  const feeders = useFeeders(value.substation);
  const dts = useDts(withDt ? value.feederId : null);

  return (
    <div className={`grid grid-cols-1 gap-4 ${withDt ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
      <Select
        label="Substation"
        value={value.substation}
        loading={substations.isLoading}
        placeholder={substations.isError ? 'Failed to load' : 'Select substation'}
        options={toOptions(substations.data)}
        onChange={(substation) => onChange({ substation, feederId: '', dtName: '' })}
      />
      <Select
        label="Feeder ID"
        value={value.feederId}
        disabled={!value.substation}
        loading={feeders.isFetching}
        placeholder={value.substation ? 'Select feeder' : 'Pick a substation first'}
        options={toOptions(feeders.data)}
        onChange={(feederId) => onChange({ ...value, feederId, dtName: '' })}
      />
      {withDt && (
        <Select
          label="DT Name"
          value={value.dtName}
          disabled={!value.feederId}
          loading={dts.isFetching}
          placeholder={value.feederId ? 'Select DT' : 'Pick a feeder first'}
          options={toOptions(dts.data)}
          onChange={(dtName) => onChange({ ...value, dtName })}
        />
      )}
    </div>
  );
}
