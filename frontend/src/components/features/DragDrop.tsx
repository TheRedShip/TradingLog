import { Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";

interface DragDropProps {
	title: string;

	accept?: string;
	maxSize?: number;

	multiple?: boolean;
	maxFiles?: number;

	file: File | null;
	setFile: (file: File | null) => void;
}

const DragDrop: React.FC<DragDropProps> = ({ title, multiple=false, accept, maxFiles=10, maxSize=10 * 1024 * 1024, file, setFile}) => {
	const inputRef = useRef<HTMLInputElement>(null);

	const openFileDialog = useCallback((e: React.MouseEvent) => {
		e.preventDefault();
		
		if (inputRef.current)
			inputRef.current.click();

	}, [])

	const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		e.preventDefault();
		e.stopPropagation();

		if (!e.target.files || !e.target.files.length)
			return ;

		const file = e.target.files[0];

		setFile(file);
	}, [])
	
	return (
		<div>
			<input 
				ref={inputRef}
				type="file"
				className="hidden"
				multiple={multiple}
				accept={accept}
				onChange={onChange}
			/>

			<label className="block text-slate-400 text-xs font-bold uppercase mb-2">{title}</label>
			<div onClick={openFileDialog} className="border-2 border-dashed border-slate-700 rounded-lg h-[126px] flex flex-col items-center justify-center text-slate-500 hover:text-violet-400 hover:border-violet-500 transition-all cursor-pointer bg-slate-800/30">
				<Upload size={24} className="mb-2" />
				{file ? (
					<span className="font-bold text-sm">{file.name}</span>
				) : (
					<span className="text-xs">Drag & Drop or Click to Upload</span>
				)}
				
			</div>
		</div>
	)
}

export default DragDrop;