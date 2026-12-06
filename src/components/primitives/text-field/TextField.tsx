import styles from "./TextField.module.css";

type TextFieldProps = {
  label: string;
  value: string;
  maxLength?: number;
  onChange: (value: string) => void;
};

export const TextField = ({
  label,
  value,
  maxLength,
  onChange,
}: TextFieldProps) => (
  <label className={styles.field}>
    <span className={styles.label}>{label}</span>
    <input
      className={styles.input}
      type="text"
      value={value}
      maxLength={maxLength}
      onChange={(event) => onChange(event.target.value)}
    />
  </label>
);
