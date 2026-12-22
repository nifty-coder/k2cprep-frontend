import { ChevronDown } from 'lucide-react';

// A labelled, required dropdown in the contact form's style. `options` are {value, label} pairs.
const SelectField = ({ id, label, placeholder, options, value, onChange }) => (
    <div className="space-y-2">
        <label htmlFor={id} className="text-sm font-black text-primary uppercase tracking-wider ml-1">{label}</label>
        <div className="relative">
            <select
                id={id}
                name={id}
                required
                value={value}
                onChange={onChange}
                className="w-full px-4 sm:px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-bold appearance-none cursor-pointer pr-12"
            >
                <option value="" disabled>{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <ChevronDown className="h-5 w-5" aria-hidden="true" />
            </div>
        </div>
    </div>
);

export default SelectField;
